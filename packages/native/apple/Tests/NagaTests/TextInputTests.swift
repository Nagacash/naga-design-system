// Copyright (c) Meta Platforms, Inc. and affiliates.

import SwiftUI
import Testing
@testable import Naga

// Swift component API spec, A2 and A3: TextInput takes core's TextInput props.

@MainActor
@Test func aTextFieldIsAtLeast44PointsTallAtEveryTextSize() {
  let field = Naga.TextInput(label: "Email", value: "", size: .sm).frame(width: 240)
  for typeSize in [DynamicTypeSize.xSmall, .large, .accessibility5] {
    let pixels = Pixels(field, typeSize: typeSize)
    // The label sits above a field at least 44 tall.
    #expect(pixels.height >= 44 + 12)
  }
}

@MainActor
@Test func aFieldLabelUsesTheSecondaryTextColor() {
  var theme = Theme.default
  theme.light.color.textSecondary = Color(.sRGB, red: 1, green: 0, blue: 0, opacity: 1)
  let pixels = Pixels(Naga.TextInput(label: "Email", value: "").frame(width: 240), theme: theme)
  #expect(pixels.contains { $0[0] > 200 && $0[1] < 60 && $0[2] < 60 && $0[3] > 200 })
}

@MainActor
@Test func textInputInitializersBuildTheSameProps() {
  let labeled = Naga.TextInput(label: "Email", value: "a@b.c", type: .email, size: .lg, isRequired: true, hasClear: true)
  let fromProps = Naga.TextInput(
    TextInputProps(type: .email, label: "Email", value: "a@b.c", size: .lg, isRequired: true, hasClear: true))
  #expect(labeled.props.label == fromProps.props.label)
  #expect(labeled.props.value == fromProps.props.value)
  #expect(labeled.props.type == fromProps.props.type)
  #expect(labeled.props.size == fromProps.props.size)
  #expect(labeled.props.isRequired == fromProps.props.isRequired)
  #expect(labeled.props.hasClear == fromProps.props.hasClear)
}

@MainActor
@Test func theFieldIsNamedByItsLabelAndItsNote() {
  #expect(Naga.TextInput(label: "Email", value: "").accessibilityName == "Email")
  #expect(Naga.TextInput(label: "Email", value: "", isRequired: true).accessibilityName == "Email, Required")
  #expect(Naga.TextInput(label: "Email", value: "", isOptional: true).accessibilityName == "Email, Optional")
  // A hidden label still names the field.
  #expect(Naga.TextInput(label: "Search", value: "", isLabelHidden: true).accessibilityName == "Search")
}

@MainActor
@Test func theFieldReadsItsDescriptionStatusAndDisabledReason() {
  let field = Naga.TextInput(
    label: "Email",
    value: "",
    description: "Work address",
    isDisabled: true,
    disabledMessage: "Managed by your admin",
    status: TextInputStatus(type: .error, message: "Not valid")
  )
  // The error is in the label; the description and the disabled reason
  // follow as the description.
  #expect(field.accessibilityLabelText == "Email, Not valid")
  #expect(field.accessibilityDescription == "Work address, Managed by your admin")
  // The reason is read only while the field is disabled.
  let enabled = Naga.TextInput(label: "Email", value: "", disabledMessage: "Managed by your admin")
  #expect(enabled.accessibilityDescription == "")
}

@MainActor
@Test func editsReachOnChangeOnlyWhileTheFieldCanBeEdited() {
  final class Edits: @unchecked Sendable { var values: [String] = [] }
  let edits = Edits()
  Naga.TextInput(label: "Name", value: "", onChange: { edits.values.append($0) }).text.wrappedValue = "A"
  Naga.TextInput(label: "Name", value: "", onChange: { edits.values.append($0) }, isDisabled: true).text.wrappedValue = "B"
  Naga.TextInput(label: "Name", value: "", onChange: { edits.values.append($0) }, isReadOnly: true).text.wrappedValue = "C"
  #expect(edits.values == ["A"])
}

@MainActor
@Test func disabledWinsOverReadOnlyAndBothHideTheClearButton() {
  let both = Naga.TextInput(label: "Name", value: "x", isDisabled: true, isReadOnly: true, hasClear: true)
  #expect(both.isDisabled)
  #expect(both.isReadOnly == false)
  #expect(both.showsClear == false)
  #expect(Naga.TextInput(label: "Name", value: "x", hasClear: true).showsClear)
  #expect(Naga.TextInput(label: "Name", value: "", hasClear: true).showsClear == false)
  #expect(Naga.TextInput(label: "Name", value: "x", isReadOnly: true, hasClear: true).showsClear == false)
}

@MainActor
@Test func theClearButtonNamesItsField() {
  #expect(NagaStrings.clearLabel("Email") == "Clear Email")
  #expect(NagaStrings.statusButton(.error) == "Error details")
}

@MainActor
@Test func aStatusColorsTheBorderUnlessTheFieldIsDisabled() {
  let error = Naga.TextInput(label: "Email", value: "", status: TextInputStatus(type: .error))
  let pixels = Pixels(error.frame(width: 240), scheme: .light)
  let red = rgba(Theme.default.light.color.borderError)
  #expect(pixels.contains { close($0, red) })
}

@MainActor
@Test func anAttachedMessageDrawsOnTheStatusGround() {
  let field = Naga.TextInput(
    label: "Email", value: "", status: TextInputStatus(type: .warning, message: "Check the domain"))
  let pixels = Pixels(field.frame(width: 240))
  // The muted ground is translucent, and Pixels reads premultiplied RGBA, so
  // compare against the premultiplied color.
  let ground = rgba(Theme.default.light.color.warningMuted)
  let alpha = ground[3]
  let premultiplied = ground.prefix(3).map { $0 * alpha / 255 } + [alpha]
  #expect(alpha < 255)
  #expect(pixels.contains { close($0, premultiplied, within: 3) })
}

// Read-only, status, and label rules from core's field.

@MainActor
@Test func aReadOnlyPasswordStaysMasked() {
  let field = Naga.TextInput(label: "Password", value: "hunter2", type: .password, isReadOnly: true)
  #expect(field.readOnlyText == String(repeating: "\u{2022}", count: 7))
  #expect(!field.readOnlyText.contains("hunter2"))
  let plain = Naga.TextInput(label: "Email", value: "a@b.co", isReadOnly: true)
  #expect(plain.readOnlyText == "a@b.co")
  #expect(plain.accessibilityDescription.contains(NagaStrings.inputReadOnly))
}

@MainActor
@Test func optionalWinsOverRequired() {
  let field = Naga.TextInput(label: "Name", value: "", isOptional: true, isRequired: true)
  #expect(field.labelNote == NagaStrings.fieldOptional)
}

@MainActor
@Test func anErrorIsInTheLabelVoiceOverReads() {
  let withMessage = Naga.TextInput(
    label: "Email", value: "", description: "Work address",
    status: TextInputStatus(type: .error, message: "Enter a valid email"))
  // The error is in the label, which VoiceOver reads with Speak Hints off.
  #expect(withMessage.accessibilityLabelText == "Email, Enter a valid email")
  #expect(withMessage.accessibilityDescription == "Work address")
  let bare = Naga.TextInput(label: "Email", value: "", status: TextInputStatus(type: .error))
  #expect(bare.accessibilityLabelText == "Email, \(NagaStrings.statusButton(.error))")
  let warning = Naga.TextInput(
    label: "Email", value: "", description: "Work address",
    status: TextInputStatus(type: .warning, message: "Check the domain"))
  #expect(warning.accessibilityDescription == "Work address, Check the domain")
  #expect(warning.accessibilityLabelText == "Email")
}

@MainActor
@Test func aStatusMessageIsAnnouncedWithItsUrgency() {
  let error = Naga.TextInput(label: "Email", value: "", status: TextInputStatus(type: .error, message: "Required"))
  #expect(error.statusAnnouncement == .init(message: "Required", type: .error))
  #expect(error.statusAnnouncement?.isError == true)
  let success = Naga.TextInput(label: "Email", value: "", status: TextInputStatus(type: .success, message: "Looks good"))
  #expect(success.statusAnnouncement == .init(message: "Looks good", type: .success))
  // The same words with another type are a change to announce.
  #expect(success.statusAnnouncement != .init(message: "Looks good", type: .warning))
  #expect(Naga.TextInput(label: "Email", value: "").statusAnnouncement == nil)
}

@MainActor
@Test func aHiddenLabelHidesTheDescription() {
  let hidden = Naga.TextInput(label: "Search", value: "", isLabelHidden: true, description: "By name or email")
  let bare = Naga.TextInput(label: "Search", value: "", isLabelHidden: true)
  #expect(Pixels(hidden.frame(width: 240)).height == Pixels(bare.frame(width: 240)).height)
}

@MainActor
@Test func smallControlsAnswerTapsAcross44PointsWithoutGrowing() {
  #expect(nagaHitInset(20) == 12)
  #expect(nagaHitInset(50) == 0)
  let dot = Color.black.frame(width: 20, height: 20)
  #expect(Pixels(dot.nagaMinimumHitArea(20)).width == Pixels(dot).width)
}

@MainActor
@Test func everyDisabledFieldKeepsItsFocusStop() {
  let withReason = Naga.TextInput(label: "Plan", value: "Team", isDisabled: true, disabledMessage: "Managed by your admin")
  #expect(withReason.keepsFocusWhileDisabled)
  let bare = Naga.TextInput(label: "Plan", value: "Team", isDisabled: true)
  #expect(bare.keepsFocusWhileDisabled)
  #expect(!Naga.TextInput(label: "Plan", value: "Team").keepsFocusWhileDisabled)
}

@MainActor
@Test func anEmptyReadOnlyFieldShowsItsPlaceholder() {
  #expect(Naga.TextInput(label: "Notes", value: "", isReadOnly: true, placeholder: "None").showsReadOnlyPlaceholder)
  #expect(!Naga.TextInput(label: "Notes", value: "Hi", isReadOnly: true, placeholder: "None").showsReadOnlyPlaceholder)
}

@MainActor
@Test func trailingButtonsTakeTheirTargetsInPlaceOfThePadding() {
  let clearAndTip = Naga.TextInput(
    label: "Email", value: "you@", status: TextInputStatus(type: .error, message: "Enter a full address"),
    statusVariant: .tooltip, hasClear: true)
  #expect(clearAndTip.hasTrailingButtons)
  #expect(!Naga.TextInput(label: "Email", value: "").hasTrailingButtons)
}

@MainActor
@Test func isHiddenHidesTheControlAndKeepsTheLabel() {
  let hidden = Naga.TextInput(label: "Email", value: "", base: NagaBaseProps(isHidden: true))
  #expect(hidden.hidesControl)
  // The control leaves layout: the view is shorter than with the control, and
  // the label still draws.
  let shown = Naga.TextInput(label: "Email", value: "")
  let hiddenHeight = Pixels(hidden.frame(width: 240)).height
  #expect(hiddenHeight > 0)
  #expect(hiddenHeight < Pixels(shown.frame(width: 240)).height)
  #expect(!shown.hidesControl)
}

@MainActor
@Test func baseIdBelongsToTheControl() {
  let field = Naga.TextInput(label: "Email", value: "", base: NagaBaseProps(id: "email"))
  #expect(field.props.base.id == "email")
  #expect(TextInputProps.baseTarget == .control)
}

// What VoiceOver reads for the drawn read-only and disabled field (record FR2).
// The rendered accessibility tree is not measured until an app-hosted test
// target exists; these assert what the view gives `accessibilityRepresentation`.

@MainActor
@Test func aReadOnlyFieldReadsAsAnUndimmedTextFieldWithItsValue() {
  let field = Naga.TextInput(label: "Account", value: "ID 12345", isReadOnly: true).accessibleFieldDescription
  #expect(field.kind == .text)
  #expect(!field.isDimmed)
  #expect(field.label == "Account")
  #expect(field.value == "ID 12345")
  #expect(field.hint == NagaStrings.inputReadOnly)
}

@MainActor
@Test func aReadOnlyPasswordReadsAsASecureField() {
  let field = Naga.TextInput(label: "Password", value: "hunter2", type: .password, isReadOnly: true).accessibleFieldDescription
  #expect(field.kind == .secure)
  #expect(!field.isDimmed)
}

@MainActor
@Test func aDisabledFieldReadsAsADimmedTextFieldWithItsReason() {
  let field = Naga.TextInput(
    label: "Plan", value: "Team", isDisabled: true, disabledMessage: "Managed by your admin"
  ).accessibleFieldDescription
  #expect(field.kind == .text)
  #expect(field.isDimmed)
  #expect(field.hint == "Managed by your admin")
  let password = Naga.TextInput(label: "Password", value: "x", type: .password, isDisabled: true).accessibleFieldDescription
  #expect(password.kind == .secure)
  #expect(password.isDimmed)
}

@MainActor
@Test func aDrawnFieldWithAnErrorCarriesItInItsLabel() {
  let field = Naga.TextInput(
    label: "Email", value: "you@", isReadOnly: true, status: TextInputStatus(type: .error, message: "Enter a full address")
  ).accessibleFieldDescription
  #expect(field.label == "Email, Enter a full address")
}

@MainActor
@Test func theTooltipStatusTipIsAButtonThatSpeaksItsMessage() {
  let field = Naga.TextInput(
    label: "Email", value: "you@", status: TextInputStatus(type: .error, message: "Enter a full address"),
    statusVariant: .tooltip)
  let tip = field.statusTipAccessibility
  #expect(tip?.isButton == true)
  #expect(tip?.label == NagaStrings.statusButton(.error))
  #expect(tip?.text == "Enter a full address")
  #expect(tip?.hint == "Enter a full address")
  // Attached and detached statuses have no tip.
  let attached = Naga.TextInput(label: "Email", value: "", status: TextInputStatus(type: .error, message: "Required"))
  #expect(attached.statusTipAccessibility == nil)
}

@MainActor
@Test func theFieldDrawsItsValueOnlyWhileReadOnlyOrDisabled() {
  #expect(!Naga.TextInput(label: "Email", value: "").isDrawn)
  #expect(Naga.TextInput(label: "Email", value: "", isReadOnly: true).isDrawn)
  #expect(Naga.TextInput(label: "Email", value: "", isDisabled: true).isDrawn)
}

@MainActor
@Test func aLongValueDoesNotGrowTheField() {
  let long = String(repeating: "A long value that would wrap ", count: 8)
  let short = Pixels(Naga.TextInput(label: "Notes", value: "Hi", isReadOnly: true).frame(width: 240))
  let wrapped = Pixels(Naga.TextInput(label: "Notes", value: long, isReadOnly: true).frame(width: 240))
  #expect(wrapped.height == short.height)
}

@MainActor
@Test func aDisabledReasonOpensOnFocusInsideTheRow() {
  // The row is not itself focusable; its drawn field is, so the reason's
  // tooltip follows focus inside the row (the drawn field's focus), not the
  // row's own focus.
  let field = Naga.TextInput(label: "Plan", value: "Team", isDisabled: true, disabledMessage: "Managed by your admin")
  guard case .inside = field.reasonTooltipFocus else {
    Issue.record("expected focus inside the row to open the reason")
    return
  }
  #expect(field.keepsFocusWhileDisabled)
}
