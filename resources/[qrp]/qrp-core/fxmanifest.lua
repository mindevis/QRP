fx_version 'cerulean'
game 'gta5'

name 'qrp-core'
author 'mindevis'
description 'QRP'
version '1.0.0'

dependency 'qrp-database'

files {
  'nui/theme.css',
  'nui/scale.js',
  'nui/assets/qrp-logo.svg',
}

client_script 'dist/client.js'
server_script 'dist/server.js'
