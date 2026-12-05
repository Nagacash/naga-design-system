// Copyright (c) Meta Platforms, Inc. and affiliates.

import Testing
@testable import Naga

// Swift component API spec, A1 and A1a. This file imports only Naga, as an
// app file does: SwiftUI comes with it, a name Naga shares with SwiftUI
// means Naga's view, and `SwiftUI.<Name>` names the system one.

@MainActor
@Test func aFileThatImportsOnlyNagaGetsNagaViews() {
  let text: Text = Text("Hello")
  let qualified: Naga.Text = text
  let button: Button = Button(label: "Save") {}
  let card = Card { Text("Inside") }
  let system: SwiftUI.Text = SwiftUI.Text("System")
  let systemButton = SwiftUI.Button("Cancel") {}
  #expect(type(of: qualified) == Naga.Text.self)
  #expect(type(of: button) == Naga.Button.self)
  #expect(type(of: card) == Naga.Card<Naga.Text>.self)
  #expect(type(of: system) == SwiftUI.Text.self)
  #expect(type(of: systemButton) == SwiftUI.Button<SwiftUI.Text>.self)
}

@Test func theGeneratedContractsComeWithNaga() {
  let props = ButtonProps(label: "Save", variant: .primary)
  #expect(props.variant == .primary)
}
