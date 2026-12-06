# Добавляет в App.xcodeproj расширение виджета NextStopWidget (Live Activity
# «следующая точка», этап 7, 06.12.2026) и встраивает его в приложение.
#
# Зачем скриптом: проект собирается в Codemagic без Xcode на руках, а
# править project.pbxproj вручную — верный способ его сломать. Гем
# xcodeproj (идёт с CocoaPods, на машинах Codemagic есть) делает это так
# же, как Xcode. Повторный запуск ничего не меняет.
#
# Запуск: ruby mobile/ios/scripts/add_widget_target.rb (из корня репозитория).

require 'xcodeproj'

ROOT = File.expand_path('..', __dir__) # mobile/ios
PROJECT_PATH = File.join(ROOT, 'App', 'App.xcodeproj')
TARGET_NAME = 'NextStopWidget'
BUNDLE_ID = 'eu.rahtis.driver.NextStopWidget'

project = Xcodeproj::Project.open(PROJECT_PATH)
app = project.targets.find { |t| t.name == 'App' } or abort('App target not found')

if project.targets.any? { |t| t.name == TARGET_NAME }
  puts "#{TARGET_NAME}: already in the project"
  exit 0
end

app_settings = app.build_configurations.first.build_settings
marketing = app_settings['MARKETING_VERSION'] || '1.0'
build = app_settings['CURRENT_PROJECT_VERSION'] || '1'
team = app_settings['DEVELOPMENT_TEAM']

widget = project.new_target(:app_extension, TARGET_NAME, :ios, '16.2', nil, :swift)

group = project.main_group.find_subpath(TARGET_NAME, true)
group.set_source_tree('<group>')
group.set_path(TARGET_NAME)
%w[NextStopWidget.swift RahtisTripAttributes.swift].each do |name|
  ref = group.new_reference(name)
  widget.add_file_references([ref])
end
group.new_reference('Info.plist')

%w[WidgetKit SwiftUI ActivityKit].each do |framework|
  ref = project.frameworks_group.new_file("System/Library/Frameworks/#{framework}.framework", :sdk_root)
  widget.frameworks_build_phase.add_file_reference(ref, true)
end

widget.build_configurations.each do |config|
  s = config.build_settings
  s['PRODUCT_BUNDLE_IDENTIFIER'] = BUNDLE_ID
  s['PRODUCT_NAME'] = '$(TARGET_NAME)'
  s['INFOPLIST_FILE'] = "#{TARGET_NAME}/Info.plist"
  s['IPHONEOS_DEPLOYMENT_TARGET'] = '16.2'
  s['SWIFT_VERSION'] = '5.0'
  s['TARGETED_DEVICE_FAMILY'] = '1'
  s['MARKETING_VERSION'] = marketing
  s['CURRENT_PROJECT_VERSION'] = build
  s['CODE_SIGN_STYLE'] = 'Automatic'
  s['DEVELOPMENT_TEAM'] = team if team
  s['SKIP_INSTALL'] = 'YES'
  s['LD_RUNPATH_SEARCH_PATHS'] = ['$(inherited)', '@executable_path/Frameworks', '@executable_path/../../Frameworks']
  s['ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME'] = ''
  s['GENERATE_INFOPLIST_FILE'] = 'NO'
end

# Встроить расширение в приложение (как «Embed Foundation Extensions» в Xcode).
embed = app.copy_files_build_phases.find { |p| p.symbol_dst_subfolder_spec == :plug_ins } ||
        app.new_copy_files_build_phase('Embed Foundation Extensions').tap { |p| p.symbol_dst_subfolder_spec = :plug_ins }
file = embed.add_file_reference(widget.product_reference, true)
file.settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }
app.add_dependency(widget)

project.save
puts "#{TARGET_NAME}: added (#{BUNDLE_ID}, #{marketing} (#{build}))"
