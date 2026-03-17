import csv
import re
import logging
import threading
import requests
import anthropic
from concurrent.futures import ThreadPoolExecutor, as_completed
from urllib.parse import quote
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from app import app
from models import Ingredient

logging.getLogger("urllib3.connectionpool").setLevel(logging.ERROR)

# ── CDN bases ───────────────────────────────────────────────────────────────
SPOONACULAR_CDN = "https://spoonacular.com/cdn/ingredients_100x100/"
SPOONACULAR_CDN2 = "https://img.spoonacular.com/ingredients_100x100/"
THEMEALDB_CDN = "https://www.themealdb.com/images/ingredients/"
FALLBACK_IMG = f"{SPOONACULAR_CDN}no-image.jpg"

DESCRIPTOR_WORDS = {
    "fresh",
    "dried",
    "frozen",
    "canned",
    "cooked",
    "raw",
    "whole",
    "ground",
    "chopped",
    "sliced",
    "diced",
    "minced",
    "peeled",
    "boneless",
    "skinless",
    "organic",
    "large",
    "small",
    "medium",
    "low-fat",
    "fat-free",
    "low_fat",
    "roasted",
    "smoked",
    "shredded",
    "grated",
    "crushed",
    "unsalted",
    "salted",
    "sweetened",
    "unsweetened",
    "plain",
    "natural",
    "pure",
    "ripe",
    "unripe",
    "baby",
    "sweet",
}

MANUAL_OVERRIDES = {
    "scallion": "spring-onions",
    "scallions": "spring-onions",
    "bell_pepper": "red-pepper",
    "bell pepper": "red-pepper",
    "capsicum": "red-pepper",
    "aubergine": "eggplant",
    "courgette": "zucchini",
    "spring onion": "spring-onion",
    "green onion": "spring-onion",
    "chili": "chili-peppers",
    "chilli": "chili-peppers",
    "chilli pepper": "chili-peppers",
    "chili pepper": "chili-peppers",
    "coriander": "cilantro",
    "pak choi": "bok-choy",
    "bok choy": "bok-choy",
    "bicarbonate of soda": "baking-soda",
    "cornflour": "cornstarch",
    "corn flour": "cornstarch",
    "prawn": "shrimp",
    "prawns": "shrimp",
    "rocket": "arugula",
    "broad bean": "fava-beans",
    "broad beans": "fava-beans",
    "double cream": "heavy-cream",
    "single cream": "light-cream",
    "plain flour": "flour",
    "self raising flour": "flour",
    "self-raising flour": "flour",
    "mince": "ground-beef",
    "beef mince": "ground-beef",
    "tomato puree": "tomato-paste",
    "tomato purée": "tomato-paste",
    "passata": "tomato-sauce",
    "swede": "turnip",
    "mange tout": "snow-peas",
    "mangetout": "snow-peas",
    "sultanas": "raisins",
    "cherry_tomato": "cherry-tomatoes",
    "cherry tomato": "cherry-tomatoes",
    "button_mushroom": "mushrooms",
    "whole_milk": "milk",
    "all_purpose_flour": "flour",
    "bread_flour": "flour",
    "white_rice": "rice",
    "strawberry": "strawberries",
    "blueberry": "blueberries",
    "raspberry": "raspberries",
    "grape": "grapes",
    "unsalted_butter": "butter",
    "ground_turkey": "ground-turkey",
    "ground_chicken": "ground-chicken",
    "egg_white": "egg-white",
    "baking_soda": "baking-soda",
    "sparkling_water": "sparkling-water",
    "portobello": "cremini-mushrooms",
    "portobello_mushroom": "cremini-mushrooms",
    "shiitake": "shiitake-mushrooms",
    "shiitake_mushroom": "shiitake-mushrooms",
    "bbq_sauce": "barbecue-sauce",
    "bbq sauce": "barbecue-sauce",
    "steak": "beef-steak",
    "crab": "crab",
    "margarine": "butter",
    "pasta": "penne",
}


# ── Anthropic client (lazy init, only used if needed) ──────────────────────
_anthropic_client = None


def get_anthropic_client():
    global _anthropic_client
    if _anthropic_client is None:
        _anthropic_client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY from env
    return _anthropic_client


# ── Per-thread HTTP session ─────────────────────────────────────────────────

_thread_local = threading.local()


def make_session() -> requests.Session:
    session = requests.Session()
    session.headers.update({"User-Agent": "Mozilla/5.0"})
    adapter = HTTPAdapter(
        pool_connections=1,
        pool_maxsize=1,
        max_retries=Retry(total=2, backoff_factor=0.3),
    )
    session.mount("http://", adapter)
    session.mount("https://", adapter)
    return session


def get_session() -> requests.Session:
    if not hasattr(_thread_local, "session"):
        _thread_local.session = make_session()
    return _thread_local.session


# ── HTTP helpers ────────────────────────────────────────────────────────────


def url_exists(url: str, timeout: int = 6) -> bool:
    try:
        r = get_session().head(url, timeout=timeout, allow_redirects=True)
        return r.status_code == 200
    except Exception:
        return False


# ── Slug generation ─────────────────────────────────────────────────────────


def generate_slugs(name: str) -> list[str]:
    name_lower = name.lower().strip()
    hyphenated = name_lower.replace("_", "-").replace(" ", "-")
    words = re.split(r"[_\- ]+", name_lower)

    candidates = []

    override = MANUAL_OVERRIDES.get(name_lower) or MANUAL_OVERRIDES.get(hyphenated)
    if override and not override.startswith("http"):
        candidates.append(override)

    candidates.append(hyphenated)
    candidates.append(hyphenated.replace("-", ""))

    for w in words:
        candidates.append(w)

    if words:
        candidates.append(words[0])
    if len(words) > 1:
        candidates.append(words[-1])
        candidates.append(f"{words[0]}-{words[1]}")

    filtered = [w for w in words if w not in DESCRIPTOR_WORDS]
    if filtered and filtered != words:
        candidates.append("-".join(filtered))
        candidates.append(filtered[0])
        if len(filtered) > 1:
            candidates.append(filtered[-1])
            candidates.append(f"{filtered[0]}-{filtered[1]}")

    base_snap = list(candidates)
    for c in base_snap:
        if not c.endswith("s"):
            candidates.append(c + "s")
        if not c.endswith("es"):
            candidates.append(c + "es")

    for c in base_snap:
        if c.endswith("ies") and len(c) > 4:
            candidates.append(c[:-3] + "y")
        elif c.endswith("es") and len(c) > 3:
            candidates.append(c[:-2])
        elif c.endswith("s") and len(c) > 2:
            candidates.append(c[:-1])

    no_nums = re.sub(r"\d+", "", hyphenated).strip("-")
    if no_nums != hyphenated:
        candidates.append(no_nums)

    seen, unique = set(), []
    for c in candidates:
        c = c.strip("-").strip()
        if c and len(c) >= 2 and c not in seen:
            seen.add(c)
            unique.append(c)
    return unique


# ── Source lookups ──────────────────────────────────────────────────────────


def try_spoonacular(slugs: list[str]) -> str | None:
    for s in slugs:
        for base in (SPOONACULAR_CDN, SPOONACULAR_CDN2):
            for ext in ("jpg", "png"):
                url = f"{base}{s}.{ext}"
                if url_exists(url):
                    return url
    return None


def try_themealdb(name: str, slugs: list[str]) -> str | None:
    raw_candidates = [name.replace("_", " ")]
    for s in slugs[:12]:
        raw_candidates.append(s.replace("-", " "))

    seen = set()
    for raw in raw_candidates:
        titled = raw.title()
        if titled in seen:
            continue
        seen.add(titled)
        encoded = quote(titled)
        for ext in ("png", "jpg"):
            url = f"{THEMEALDB_CDN}{encoded}.{ext}"
            if url_exists(url):
                return url
    return None


def try_ai_slug(name: str) -> str | None:
    """
    Ask Claude to suggest the best Spoonacular/MealDB slug for an ingredient
    that our brute-force guesser couldn't find. Claude knows these CDNs well
    and can suggest aliases we haven't thought of.
    Returns a verified URL or None.
    """
    print(f"          → asking Claude for slug suggestions for '{name}'...")

    prompt = f"""I'm looking for ingredient images from two CDNs:
- Spoonacular: https://spoonacular.com/cdn/ingredients_100x100/SLUG.jpg (or .png)
- TheMealDB: https://www.themealdb.com/images/ingredients/NAME.png

The ingredient is: "{name.replace("_", " ")}"

Give me up to 8 slug/name candidates that are most likely to exist on these CDNs.
Think about: common alternate names, how food sites typically label this ingredient,
singular/plural variants, compound names.

Reply with ONLY a JSON array of strings, nothing else. Example:
["slug-one", "slug-two", "Slug Three"]

Spoonacular uses lowercase-hyphenated slugs.
TheMealDB uses Title Case names (spaces allowed).
Mix both styles in your suggestions."""

    try:
        client = get_anthropic_client()
        message = client.messages.create(
            model="claude-haiku-4-5-20251001",  # fast + cheap, perfect for this
            max_tokens=256,
            messages=[{"role": "user", "content": prompt}],
        )
        raw = message.content[0].text.strip()

        # Parse the JSON array
        import json

        # Strip any accidental markdown fences
        raw = re.sub(r"```(?:json)?", "", raw).strip().strip("`")
        suggestions = json.loads(raw)

        if not isinstance(suggestions, list):
            return None

        print(f"          → Claude suggested: {suggestions}")

        # Try each suggestion against both CDNs
        for suggestion in suggestions:
            s = str(suggestion).strip()

            # Try as Spoonacular slug (lowercase-hyphenated)
            spoon_slug = s.lower().replace(" ", "-")
            for base in (SPOONACULAR_CDN, SPOONACULAR_CDN2):
                for ext in ("jpg", "png"):
                    url = f"{base}{spoon_slug}.{ext}"
                    if url_exists(url):
                        return url

            # Try as MealDB name (Title Case)
            meal_name = s.title()
            encoded = quote(meal_name)
            for ext in ("png", "jpg"):
                url = f"{THEMEALDB_CDN}{encoded}.{ext}"
                if url_exists(url):
                    return url

    except Exception as e:
        print(f"          → Claude error: {e}")

    return None


# ── Main lookup ─────────────────────────────────────────────────────────────


def get_image_url(name: str) -> tuple[str, str]:
    name_lower = name.lower().strip()
    hyphenated = name_lower.replace("_", "-").replace(" ", "-")

    # Direct URL override
    override = MANUAL_OVERRIDES.get(name_lower) or MANUAL_OVERRIDES.get(hyphenated)
    if override and override.startswith("http"):
        if url_exists(override):
            return override, "override"

    slugs = generate_slugs(name)

    result = try_spoonacular(slugs)
    if result:
        return result, "spoonacular"

    result = try_themealdb(name, slugs)
    if result:
        return result, "themealdb"

    # Last resort: ask Claude to suggest better slugs, still validate against CDNs
    result = try_ai_slug(name)
    if result:
        return result, "ai+cdn"

    return FALLBACK_IMG, "MISS"


# ── Worker ──────────────────────────────────────────────────────────────────


def process_ingredient(args):
    idx, ing_id, ing_name = args
    url, source = get_image_url(ing_name)
    return idx, ing_id, ing_name, url, source


# ── CSV generation ──────────────────────────────────────────────────────────


def generate_csv(max_workers: int = 8):
    with app.app_context():
        ingredients = Ingredient.query.all()
        total = len(ingredients)
        results = [None] * total
        found = 0
        completed = 0

        print(f"Processing {total} ingredients with {max_workers} workers...\n")

        with ThreadPoolExecutor(max_workers=max_workers) as executor:
            futures = {
                executor.submit(
                    process_ingredient, (i, ing.ingredient_id, ing.ingredient_name)
                ): i
                for i, ing in enumerate(ingredients)
            }
            for future in as_completed(futures):
                try:
                    idx, ing_id, ing_name, img_url, source = future.result()
                except Exception as e:
                    print(f"  ERROR: {e}")
                    continue

                results[idx] = (ing_id, ing_name, img_url)
                completed += 1
                has = source != "MISS"
                if has:
                    found += 1
                pct = (found / completed) * 100
                status = "✓" if has else "✗"
                print(
                    f"[{completed}/{total}] {status} {ing_name:<35} [{source:<12}]  ({pct:.1f}%)"
                )

        with open(
            "ingredients_with_images.csv", "w", newline="", encoding="utf-8"
        ) as f:
            writer = csv.writer(f)
            writer.writerow(["ingredient_id", "ingredient_name", "ingredient_img"])
            for row in results:
                if row:
                    writer.writerow(row)

        coverage = (found / total) * 100 if total else 0
        print(f"\n✓ Done. Coverage: {found}/{total} ({coverage:.1f}%)")

        misses = [r[1] for r in results if r and "no-image" in r[2]]
        if misses:
            print(f"\nStill missed ({len(misses)}):")
            for m in misses:
                print(f"  - {m}")
        else:
            print("\n🎉 100% coverage!")


if __name__ == "__main__":
    generate_csv()
