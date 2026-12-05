// Copyright (c) Meta Platforms, Inc. and affiliates.

/// Draws one node of a wire tree a logic core sends (AST-082 FR19) with the
/// Naga view for its component; `send` carries its callbacks back to the
/// core. A node this package cannot draw yet, or could not read, renders as
/// unsupported in its place, and its siblings still render.
public struct NagaNodeView: View {
  let node: NagaNode
  let send: @Sendable (NagaAction) -> Void

  public init(_ node: NagaNode, send: @escaping @Sendable (NagaAction) -> Void) {
    self.node = node
    self.send = send
  }

  public var body: some View {
    switch node {
    case .button(let button): Button(button.viewProps(send: send))
    case .text(let text): Text(text.viewProps(send: send))
    case .heading(let heading): Heading(heading.viewProps(send: send))
    case .textInput(let input): TextInput(input.viewProps(send: send))
    case .card(let card): Card(card.viewProps(send: send), children: card.props.children ?? [], send: send)
    case .icon(let icon): Icon(icon.viewProps(send: send))
    case .avatar(let avatar):
      Avatar(avatar.viewProps(send: send)) { NagaNodeList(nodes: avatar.props.status ?? [], send: send) }
    case .avatarStatusDot(let dot): AvatarStatusDot(dot.viewProps(send: send))
    case .thumbnail(let thumbnail): Thumbnail(thumbnail.viewProps(send: send))
    case .item(let item):
      Item(item.viewProps(send: send)) {
        NagaNodeList(nodes: item.props.startContent ?? [], send: send)
      } endContent: {
        NagaNodeList(nodes: item.props.endContent ?? [], send: send)
      } marker: {
        NagaNodeList(nodes: item.props.marker ?? [], send: send)
      }
    case .listItem(let row):
      ListItem(row.viewProps(send: send)) {
        NagaNodeList(nodes: row.props.startContent ?? [], send: send)
      } endContent: {
        NagaNodeList(nodes: row.props.endContent ?? [], send: send)
      }
    default: NagaUnsupportedNode(component: Self.componentName(node))
    }
  }

  /// The component a node names on the wire.
  static func componentName(_ node: NagaNode) -> String {
    switch node {
    case .avatar: "Avatar"
    case .avatarStatusDot: "AvatarStatusDot"
    case .badge: "Badge"
    case .button: "Button"
    case .card: "Card"
    case .divider: "Divider"
    case .heading: "Heading"
    case .hStack: "HStack"
    case .icon: "Icon"
    case .item: "Item"
    case .listItem: "ListItem"
    case .progressBar: "ProgressBar"
    case .selector: "Selector"
    case .switch: "Switch"
    case .text: "Text"
    case .thumbnail: "Thumbnail"
    case .textInput: "TextInput"
    case .vStack: "VStack"
    case .unsupported(let component, _): component
    }
  }
}

/// A node drawn in place of one the package cannot draw: a dashed box naming
/// the component, so a developer sees what is missing and the rest of the tree
/// keeps its layout.
struct NagaUnsupportedNode: View {
  let component: String
  @Environment(\.naga) private var naga

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: naga.tokens.radius.element, style: .continuous)
    SwiftUI.Text(component)
      .font(naga.font(TypeStyle(naga.tokens.font.code, families: naga.tokens.font.family.code)))
      .foregroundStyle(naga.tokens.color.textSecondary)
      .padding(naga.tokens.space.s2)
      .overlay(shape.strokeBorder(naga.tokens.color.borderEmphasized, style: StrokeStyle(lineWidth: naga.tokens.size.borderWidth, dash: [4, 3])))
      .accessibilityLabel(SwiftUI.Text(component))
  }
}

/// Wire nodes drawn in order, as a content slot holds them.
public struct NagaNodeList: View {
  let nodes: [NagaNode]
  let send: @Sendable (NagaAction) -> Void

  public var body: some View {
    ForEach(nodes, id: \.key) { node in
      NagaNodeView(node, send: send)
    }
  }
}
