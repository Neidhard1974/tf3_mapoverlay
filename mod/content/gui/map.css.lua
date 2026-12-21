local styles = require "::/gui/main/stylesheetutil.lua"
function data()
    local result = {}
    local add = styles.makeAdder(result)
    local colors = api.gui.genericRep.get(api.gui.genericRep.find("::/gui/main/default_colors.gres")).data
    -- Match the 24-unit terrain icon and the native layer button's padding.
    add("Button!neidhard-map-button", {
        size = {32,32}, padding = {4,4,4,4}, margin = {1,1,1,1},
        gravity = {0.5,0.5}, backgroundColor1 = colors.BaseMedium,
    })
    add("Button!neidhard-map-button:hover", {backgroundColor1 = colors.AccentMedium})
    add("Window!neidhard-map-window", {minSize = {240,-1}})
    add("Window!neidhard-map-window Window::TitleLayout Window::Title", {
        fontSize = 17, fontWeight = "Medium", padding = {4,8,4,8},
    })
    add("!neidhard-panel", {
        minSize = {208,-1}, padding = {10,16,14,16},
    })
    add("BoxLayout!neidhard-options", {innerSpacing = {6,6}})
    return result
end
