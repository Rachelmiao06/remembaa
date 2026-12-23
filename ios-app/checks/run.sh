#!/bin/zsh
# The phone's rules, compiled and run on this Mac. No iPhone, no simulator.
set -e
cd "${0:A:h}/.."
out=$(mktemp -d); trap 'rm -rf $out' EXIT
p=ios/App/App/Phone
xcrun swiftc -swift-version 5 $p/Plan.swift $p/Rules.swift $p/PhoneStore.swift checks/main.swift -o $out/checks
$out/checks
