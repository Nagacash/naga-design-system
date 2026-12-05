// Copyright (c) Meta Platforms, Inc. and affiliates.

// `import Naga` is the only import an app file needs: it brings SwiftUI and
// the generated contracts with it. In a file that imports only Naga, a name
// Naga shares with SwiftUI (`Button`, `Text`) means Naga's view, and
// `SwiftUI.Button` names the system one (Swift component API spec, A1, A1a).
@_exported import NagaNative
@_exported import SwiftUI
