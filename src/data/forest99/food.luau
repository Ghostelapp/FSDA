-- 3. Hunger and berries
local function setupPlayer(player)
    if player:GetAttribute("Food") == nil then player:SetAttribute("Food", 0) end
    if player:GetAttribute("Hunger") == nil then player:SetAttribute("Hunger", 20) end
end
Players.PlayerAdded:Connect(setupPlayer)
for _, player in ipairs(Players:GetPlayers()) do setupPlayer(player) end
local bush = part("Berries", -14, 2, 10, Vector3.new(4, 3, 4), Color3.fromRGB(141, 65, 110))
prompt(bush, "Pick berries", function(player)
    player:SetAttribute("Food", (player:GetAttribute("Food") or 0) + 1)
end)
local basket = part("Basket", -5, 1, 2, Vector3.new(2, 1, 2), Color3.fromRGB(179, 140, 85))
prompt(basket, "Eat berries", function(player)
    if (player:GetAttribute("Food") or 0) < 1 then return end
    player:SetAttribute("Food", player:GetAttribute("Food") - 1)
    player:SetAttribute("Hunger", math.min(20, player:GetAttribute("Hunger") + 10))
end)
table.insert(hooks, function(_, left)
    if left % 2 ~= 0 then return end
    for _, player in ipairs(Players:GetPlayers()) do
        local hunger = math.max(0, (player:GetAttribute("Hunger") or 20) - 1)
        player:SetAttribute("Hunger", hunger)
        local body = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
        if body and hunger == 0 then body:TakeDamage(3) end
    end
end)
