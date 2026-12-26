# The window people see when they open Horizon-Browser-Mac.dmg (read by dmgbuild)
import os
here = os.path.dirname(os.path.abspath(defines['settings']))
app = defines['app']
format = 'UDZO'
filesystem = 'HFS+'
files = [app]
symlinks = {'Applications': '/Applications'}
icon = os.path.join(here, '..', 'build', 'icon.icns')
background = os.path.join(here, 'background.png')
window_rect = ((240, 200), (660, 420))
default_view = 'icon-view'
show_status_bar = show_tab_view = show_toolbar = show_pathbar = show_sidebar = False
icon_size = 112
text_size = 13
icon_locations = {os.path.basename(app): (170, 190), 'Applications': (490, 190)}
