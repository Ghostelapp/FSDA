-- 5. Camp workshop
local function buy(player, price)
    if (player:GetAttribute("Wood") or 0) < price then return false end
    addWood(player, -price)
    return true
end
local bench = part("Workshop", 7, 2, 6, Vector3.new(4, 2, 3), Color3.fromRGB(129, 100, 78))
prompt(bench, "Upgrade fire (3 wood)", function(player)
    if fuelPerLog == 4 and buy(player, 3) then fuelPerLog = 8 end
end)
local site = part("Shelter", -8, 1, -6, Vector3.new(6, 1, 6), grass)
prompt(site, "Build roof (2 wood)", function(player)
    if camp:FindFirstChild("Roof") or not buy(player, 2) then return end
    part("Roof", -8, 8, -6, Vector3.new(9, 1, 8), Color3.fromRGB(120, 80, 51))
end)
