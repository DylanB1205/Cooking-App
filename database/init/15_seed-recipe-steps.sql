INSERT INTO recipesteps (
    step_id,
    recipe_id,
    step_desc,
    step_num,
    has_timer,
    timer_mins,
    created_at
) VALUES
-- Grandma's cookies
('cd7f5d64-5aac-4072-9455-d1dd5a72fc11','d35bf187-1605-4195-ac2d-9f1fd30bdbb7','Mix all the ingredients in the bowl.',1,False,0,'2026-02-25 21:05:27.930143'),
('4a35488b-c4b8-420b-88de-7933012f8dc8','d35bf187-1605-4195-ac2d-9f1fd30bdbb7','Put the cookies on a baking sheet.',2,False,0,'2026-02-25 21:05:27.930143'),
('02a0fcd7-d83f-4324-bff4-675de34e8a7c','d35bf187-1605-4195-ac2d-9f1fd30bdbb7','Bake the cookies for 20 minutes.',3,False,0,'2026-02-25 21:05:27.930143'),
-- Fancy popcorn
('611b56d7-1589-4d77-987f-286e69030a02','599e881d-b238-4bbc-983d-ca2e153d7f9e','Add oil to the popcorn kernels.',1,False,0,'2026-02-25 21:05:27.930143'),
('9e6fffbb-c5d9-488c-a0de-4c65088552c2','599e881d-b238-4bbc-983d-ca2e153d7f9e','Add a little fanciness to them (glitter, etc.).',2,False,0,'2026-02-25 21:05:27.930143'),
('ee0db488-a1a9-48ec-a76c-63e13572b792','599e881d-b238-4bbc-983d-ca2e153d7f9e','Heat the kernels and pop them.',3,False,0,'2026-02-25 21:05:27.930143'),
-- Ohio Steak
('700381b8-dc23-4a43-84e2-4ad1d7f0b4f7','ecdd966a-8527-4d19-9f3f-196dbabb3dc3','Beat the spices into the steak.',1,False,0,'2026-02-25 21:05:27.930143'),
('cc224a5b-c7b5-4029-b000-081c4370d60a','ecdd966a-8527-4d19-9f3f-196dbabb3dc3','Seare the steak.',2,False,0,'2026-02-25 21:05:27.930143'),
('ec9e8482-e72a-4fb5-b8a0-f2df036cd62b','ecdd966a-8527-4d19-9f3f-196dbabb3dc3','Let it rest and add beans.',3,False,0,'2026-02-25 21:05:27.930143');
