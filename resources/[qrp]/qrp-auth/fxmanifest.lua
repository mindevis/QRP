fx_version 'cerulean'
game 'gta5'

name 'qrp-auth'
author 'mindevis'
description 'QRP auth'
version '1.0.0'

dependency 'qrp-core'

loadscreen 'nui/loading/index.html'
loadscreen_manual_shutdown 'yes'
loadscreen_cursor 'yes'
ui_page 'nui/blank.html'

files {
  'nui/blank.html',
  'nui/loading/index.html',
  'nui/loading/style.css',
  'nui/loading/enter.css',
  'nui/loading/app.js',
  'nui/loading/assets/city.jpg',
  'nui/loading/assets/qrp-logo.svg',
}

client_script 'dist/client.js'
server_script 'dist/server.js'
