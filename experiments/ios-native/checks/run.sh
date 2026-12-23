#!/bin/zsh
# Builds and runs the checks with Apple's command line tools. No Xcode, no iPhone, no notification permission.
set -e
cd "${0:A:h}/.."
work=$(mktemp -d); trap 'rm -rf $work' EXIT
# Some command line tools releases ship the SwiftBridging module twice; this hides one copy for this build only.
flags=()
inc=/Library/Developer/CommandLineTools/usr/include/swift
if [[ $(xcode-select -p) == *CommandLineTools && -f $inc/module.modulemap && -f $inc/bridging.modulemap ]]; then
  : > $work/empty
  print -r -- "{\"version\":0,\"roots\":[{\"type\":\"directory\",\"name\":\"$inc\",\"contents\":[{\"type\":\"file\",\"name\":\"module.modulemap\",\"external-contents\":\"$work/empty\"}]}]}" > $work/ov.yaml
  flags=(-vfsoverlay $work/ov.yaml -Xcc -ivfsoverlay -Xcc $work/ov.yaml)
fi
echo "== app files, type check against the Mac's SDK (not the iPhone's)"
xcrun swiftc $flags -typecheck -parse-as-library -swift-version 5 -target arm64-apple-macosx14.0 Jidemie/Core/*.swift Jidemie/App/*.swift
echo "== rules"
xcrun swiftc $flags -swift-version 5 Jidemie/Core/*.swift checks/main.swift -o $work/checks
$work/checks
echo "== three separate processes, one file"
$work/checks tap $work/state.json; $work/checks tap $work/state.json; $work/checks show $work/state.json
[[ -n $1 ]] && $work/checks show $work/state.json > $1 || true
