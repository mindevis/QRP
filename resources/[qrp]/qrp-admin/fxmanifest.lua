fx_version 'cerulean'
game 'gta5'

name 'qrp-admin'
author 'mindevis'
description 'QRP admin'
version '1.0.0'

dependency 'qrp-core'

ui_page 'nui/index.html'

files {
  'nui/index.html',
  'nui/style.css',
  'nui/app.js',
}

client_script 'dist/client.js'
server_script 'dist/server.js'
