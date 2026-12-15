fx_version 'cerulean'
game 'gta5'

name 'qrp-interiors'
author 'mindevis'
description 'QRP interiors'
version '1.0.0'

dependency 'qrp-core'

files {
  'nui/assets/*.png',
  'nui/assets/*.jpg',
}

client_script 'dist/client.js'
server_script 'dist/server.js'
