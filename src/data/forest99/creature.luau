-- 4. Forest spirit
local home = Vector3.new(24, 3, -18)
local spirit = part("Spirit", home.X, home.Y, home.Z, Vector3.new(3, 3, 3), Color3.fromRGB(136, 166, 218))
spirit.Shape = Enum.PartType.Ball
spirit.CanCollide = false
local patrol = 0
table.insert(hooks, function(dark)
    patrol += 0.4
    local goal = home + Vector3.new(5 * math.cos(patrol), 0, 5 * math.sin(patrol))
    local closest = 40
    if dark then
        for _, player in ipairs(Players:GetPlayers()) do
            local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
            if root then
                local distance = (root.Position - spirit.Position).Magnitude
                local sheltered = flame.Enabled and (root.Position - hearth.Position).Magnitude < 12
                local roof = camp:FindFirstChild("Roof")
                local underRoof = roof and math.abs(root.Position.X - roof.Position.X) < 4.5
                    and math.abs(root.Position.Z - roof.Position.Z) < 4
                if distance < closest and not sheltered and not underRoof then
                    goal = Vector3.new(root.Position.X, 3, root.Position.Z)
                    closest = distance
                end
            end
        end
    end
    local delta = goal - spirit.Position
    if delta.Magnitude > 0.1 then spirit.Position += delta.Unit * math.min(4, delta.Magnitude) end
end)
