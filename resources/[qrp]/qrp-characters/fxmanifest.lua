fx_version 'cerulean'
game 'gta5'

name 'qrp-characters'
author 'mindevis'
description 'QRP characters'
version '1.0.0'

dependency 'qrp-core'

ui_page 'nui/index.html'

files {
  'nui/index.html',
  'nui/style.css',
  'nui/app.js',
  'nui/assets/*.svg',
  'nui/assets/brows/*.svg',
  'nui/assets/brows/*.png',
  'nui/assets/beards/*.svg',
  'nui/assets/beards/*.png',
  'nui/assets/parents/*.png',
  'nui/assets/hairs/male/*.jpg',
  'nui/assets/hairs/female/*.jpg',
  'nui/assets/clothes/*.png',
}

client_script 'dist/client.js'
server_script 'dist/server.js'
