```mermaid
---
title: Database Basic Design
---
erDiagram
    ingredient ||--|{ store_ingredient : "sold at many stores"
    ingredient ||--|{ user_ingredient : "used in many pantries"
    user ||--|{ store : "owns stores (if grocery_admin)"
    store ||--|{ store_ingredient : "provides many items"
    store ||--|{ user_ingredient : "sells to pantries"
    user ||--|{ user_ingredient : "has many in pantry"
```