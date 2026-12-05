// Copyright (c) Meta Platforms, Inc. and affiliates.

import SwiftUI

/// Core's `Banner` statuses.
public enum NagaBannerStatus: String, CaseIterable, Sendable {
  case info
  case warning
  case error
  case success

  /// The shared icon name for this status (AST-082 FR17), drawn as the
  /// theme's or the platform's symbol for it.
  var iconName: String { rawValue }

  func groundColor(_ color: ColorTokens) -> Color {
    switch self {
    case .info: color.accentMuted
    case .warning: color.warningMuted
    case .error: color.errorMuted
    case .success: color.successMuted
    }
  }

  func iconColor(_ color: ColorTokens) -> Color {
    switch self {
    case .info: color.accent
    case .warning: color.warning
    case .error: color.error
    case .success: color.success
    }
  }
}

/// A message about the page or a section of it. The status sets the color
/// and icon only; the title must say what happened, because the icon is
/// decorative to VoiceOver.
public struct Banner: View {
  let status: NagaBannerStatus
  let title: String
  let description: String?
  @Environment(\.naga) private var naga

  public init(status: NagaBannerStatus, title: String, description: String? = nil) {
    self.status = status
    self.title = title
    self.description = description
  }

  public var body: some View {
    HStack(alignment: .firstTextBaseline, spacing: naga.tokens.space.s2) {
      if let icon = naga.icon(status.iconName) {
        // Sized with the title so it grows with Dynamic Type.
        icon.sized(naga.tokens.font.body.size * naga.textScale)
          .font(naga.font(TypeStyle(naga.tokens.font.body, families: naga.tokens.font.family.body)))
          .foregroundStyle(status.iconColor(naga.tokens.color))
          .accessibilityHidden(true)
      }
      VStack(alignment: .leading, spacing: naga.tokens.space.s1) {
        Text(title, weight: .semibold)
        if let description {
          Text(description, color: .secondary)
        }
      }
      .frame(maxWidth: .infinity, alignment: .leading)
    }
    .padding(naga.tokens.space.s3)
    .background(
      RoundedRectangle(cornerRadius: naga.tokens.radius.container, style: .continuous)
        .fill(status.groundColor(naga.tokens.color))
    )
    .accessibilityElement(children: .ignore)
    .accessibilityLabel(SwiftUI.Text(accessibilityText))
  }

  /// What VoiceOver reads: the title, then the description.
  var accessibilityText: String {
    description.map { "\(title), \($0)" } ?? title
  }
}
