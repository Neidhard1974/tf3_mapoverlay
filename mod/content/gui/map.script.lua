function data()
    local react = ug_require "::/gui/main/react.lua"
    local ui = ug_require "::/gui/main/builtin.lua"
    local globals = ug_require "::/gui/main/game_react_globals.tl"
    local available = @@MASK@@
    local windowId = "neidhard.tf3.layers"
    local function tr(key, english)
        local id = "NEIDHARD_TF3_" .. key
        local text = _(id)
        if not text or text == "" or text == id then return english end
        return text
    end

    local function apply(mask)
        local r = api.gui.rendering
        local env = r.getEnvironment()
        local value = math.floor(env.atmosphere.cloudBase) + (256 + mask) / 512
        if value >= env.atmosphere.cloudTop then value = value - 1 end
        env.atmosphere.cloudBase = value
        r.setEnvironment(env)
        assert(r.getEnvironment().atmosphere.cloudBase == value)
    end

    local function checked(mask, bit)
        return math.floor(mask / bit) % 2 == 1
    end

    local windowKey = 0
    local Options
    Options = react.RegisterWrapperRecipe("NeidhardMapOptions", ui.Window, function(params)
        local session = params.session
        local state = react.useState({mask = session:get(), err = false})
        local s = state:old()
        local function change(mask)
            local success = pcall(apply, mask)
            if success then session:set(mask) end
            state:set({mask = session:get(), err = not success})
        end
        local rows = {}
        local function add(label, value, fn)
            rows[#rows + 1] = ui.CheckBox{
                label = label, value = value, onValueChange = fn
            }
        end
        local all = s.mask == 0 and 0 or (s.mask == available and 1 or -1)
        add(tr("ALL","All layers"), all, function(value)
            change(value == 1 and available or 0)
        end)
        local names = {"Roads","Railways","Water","Forest","Settlements","Place names","Satellite imagery"}
        for i, english in ipairs(names) do
            local bit = 2 ^ (i - 1)
            if checked(available, bit) then
                local on = checked(s.mask, bit)
                add(tr("LAYER_" .. i, english), on and 1 or 0, function(value)
                    change(s.mask + (value == 1 and bit or -bit))
                end)
            end
        end
        if s.err then
            rows[#rows + 1] = ui.TextView{text = tr("ERROR","Could not update the overlay.")}
        end
        return ui.Window{
            meta = {class = "neidhard-map-window"},
            initialX = params.x, initialY = params.y,
            id = windowId, title = tr("TITLE","Map overlays"),
            movable = true, closable = true, autoVisibilityOnFocusChange = false,
            onClose = params.close,
            content = ui.Component{
                meta = {class = "neidhard-panel"},
                layout = ui.BoxLayout{
                    meta = {class = "neidhard-options"},
                    orientation = ui.type.Orientation.Vertical, children = rows
                }
            }
        }
    end)

    local Overlay = react.RegisterRecipe("NeidhardTF3Overlay", function()
        local anchor = react.useSelfRef()
        local session = react.useRef(0)
        local started = react.useRef(false)
        -- Only write in an event/step callback, never during recipe transformation.
        react.onStep(function()
            if started:get() then return end
            started:set(true)
            pcall(apply, 0)
        end)
        local function open()
            local windows = globals.getDefaultWindowApi()
            if not windows then return end
            -- TF3 uses normalized positions. A fresh key discards the last dragged position.
            local button = anchor:get()
            local top = button:getPosition(0, 0)
            local bottom = button:getPosition(0, 1)
            windows.removeAllWindows(Options)
            windowKey = windowKey + 1
            windows.addWindow(Options, tostring(windowKey), {
                x = bottom.x, y = bottom.y + (bottom.y - top.y) * 0.25,
                session = session,
                close = function() windows.removeAllWindows(Options) end
            })
        end
        return ui.BoxLayout{
            orientation = ui.type.Orientation.Horizontal,
            children = {
                ui.Button{
                    meta = {class = "neidhard-map-button", tooltip = tr("TITLE","Map overlays")},
                    content = ui.ImageView{path = "::/gui/layers/icons/symbol_terrain_wireframe.tga"},
                    onClick = open
                }
            }
        }
    end)
    return {Overlay = Overlay}
end
