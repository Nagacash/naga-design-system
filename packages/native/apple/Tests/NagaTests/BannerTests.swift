// Copyright (c) Meta Platforms, Inc. and affiliates.

import SwiftUI
import Testing
@testable import Naga

@Test func bannerStatusesUseSharedIconNamesAndCoreTokens() {
  let style = NagaStyle(tokens: Theme.default.light)
  #expect(NagaBannerStatus.allCases.map(\.iconName) == ["info", "warning", "error", "success"])
  for status in NagaBannerStatus.allCases {
    #expect(style.icon(status.iconName) != nil)
  }
  let color = Theme.default.light.color
  #expect(NagaBannerStatus.info.groundColor(color) == color.accentMuted)
  #expect(NagaBannerStatus.error.groundColor(color) == color.errorMuted)
  #expect(NagaBannerStatus.warning.iconColor(color) == color.warning)
  #expect(NagaBannerStatus.success.iconColor(color) == color.success)
}

@Test func aThemeReplacesASharedIcon() {
  let style = NagaStyle(tokens: Theme.default.light, icons: ["success": "checkmark.seal.fill"])
  #expect(style.icon("success") == "checkmark.seal.fill")
  #expect(style.icon("error") == "exclamationmark.circle.fill")
}

@MainActor
@Test func aBannerPaintsItsStatusGround() {
  var theme = Theme.default
  theme.light.color.successMuted = Color(.sRGB, red: 253 / 255, green: 230 / 255, blue: 138 / 255, opacity: 1)
  let banner = Naga.Banner(status: .success, title: "Saved").frame(width: 240)
  let pixels = Pixels(banner, theme: theme)
  #expect(close(pixels.at(pixels.width - 6, pixels.height / 2), rgba("#FDE68AFF")))
}

@MainActor
@Test func aBannerReadsItsTitleThenItsDescription() {
  #expect(Naga.Banner(status: .error, title: "Upload failed").accessibilityText == "Upload failed")
  #expect(
    Naga.Banner(status: .error, title: "Upload failed", description: "Try again.").accessibilityText
      == "Upload failed, Try again."
  )
}

@MainActor
@Test func aBannerGrowsAtTheLargestTextSize() {
  let banner = Naga.Banner(status: .info, title: "Heads up", description: "Details.").frame(width: 320)
  let large = Pixels(banner)
  let largest = Pixels(banner, typeSize: .accessibility5)
  #expect(largest.height > large.height * 2)
}
