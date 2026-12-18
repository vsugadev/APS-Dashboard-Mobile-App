#!/bin/bash
# Double-click in Finder to build the native iOS app with Xcode and run it in the Simulator.
"$(dirname "$0")/scripts/aps.sh" build-ios-local
