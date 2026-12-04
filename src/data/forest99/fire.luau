-- 2. Wood and fuel
local function addWood(player, amount)
    player:SetAttribute("Wood", (player:GetAttribute("Wood") or 0) + amount)
end
local log = part("Wood", 12, 1, 0, Vector3.new(5, 1, 2), Color3.fromRGB(125, 82, 45))
prompt(log, "Collect wood", function(player) addWood(player, 1) end)
prompt(hearth, "Add wood", function(player)
    if (player:GetAttribute("Wood") or 0) < 1 then return end
    addWood(player, -1)
    fuel += fuelPerLog
    flame.Enabled = true
end)
table.insert(hooks, function(dark)
    if dark then fuel = math.max(0, fuel - 1) end
    flame.Enabled = fuel > 0
end)
