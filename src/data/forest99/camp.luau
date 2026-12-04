-- 1. Camp
local Players = game:GetService("Players")
local Lighting = game:GetService("Lighting")
local camp = Instance.new("Folder", workspace)
camp.Name = "Forest99"
local function part(name, x, y, z, size, colour)
    local p = Instance.new("Part")
    p.Name = name
    p.Anchored = true
    p.Size = size
    p.Position = Vector3.new(x, y, z)
    p.Color = colour
    p.Parent = camp
    return p
end
local grass = Color3.fromRGB(52, 94, 66)
part("Clearing", 0, 0, 0, Vector3.new(90, 1, 90), grass)
local spawn = Instance.new("SpawnLocation", camp)
spawn.Anchored = true
spawn.Position = Vector3.new(0, 1, 9)
local function setCampSpawn(player)
    player.RespawnLocation = spawn
end
Players.PlayerAdded:Connect(setCampSpawn)
for _, player in ipairs(Players:GetPlayers()) do setCampSpawn(player) end
for i = 1, 18 do
    local angle = i * math.pi / 9
    local x, z = 36 * math.cos(angle), 36 * math.sin(angle)
    part("Trunk", x, 3, z, Vector3.new(2, 6, 2), Color3.fromRGB(100, 72, 45))
    part("Leaves", x, 8, z, Vector3.new(7, 7, 7), grass)
end
local hearth = part("Campfire", 0, 1, 0, Vector3.new(4, 1, 4), Color3.fromRGB(105, 70, 49))
local flame = Instance.new("Fire", hearth)
local sign = Instance.new("BillboardGui", hearth)
sign.Size = UDim2.fromOffset(260, 64)
sign.StudsOffset = Vector3.new(0, 5, 0)
sign.AlwaysOnTop = true
local label = Instance.new("TextLabel", sign)
label.Size = UDim2.fromScale(1, 1)
label.BackgroundTransparency = 0.3
label.TextColor3 = Color3.new(1, 1, 1)
label.TextScaled = true
local function prompt(object, action, callback)
    local p = Instance.new("ProximityPrompt", object)
    p.ActionText = action
    p.ObjectText = object.Name
    p.Triggered:Connect(callback)
end
local night = 1
local daySeconds, nightSeconds = 12, 10
local fuel, fuelPerLog = 6, 4
local hooks = {}
local function tickCamp(dark, secondsLeft)
    for _, update in ipairs(hooks) do update(dark, secondsLeft) end
    label.Text = string.format("%s %d | %ds | Fuel %d", dark and "Night" or "Day", night, secondsLeft, fuel)
end
