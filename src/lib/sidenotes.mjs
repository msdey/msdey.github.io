// Turns Markdown footnotes into notes in the margin, placed beside the sentence.
export default function sidenotes() {
  return (tree) => {
    const notes = new Map();
    const walk = (node, visit) => {
      for (let i = 0; i < (node.children?.length ?? 0); i++) {
        const child = node.children[i];
        const next = visit(child, node, i);
        if (next === 'removed') i--;
        else if (next === 'skip') i++;
        else walk(child, visit);
      }
    };
    walk(tree, (node, parent, i) => {
      if (node.tagName !== 'section' || node.properties?.dataFootnotes === undefined) return;
      walk(node, (li) => {
        if (li.tagName !== 'li') return;
        const inline = li.children
          .filter((c) => c.type === 'element')
          .flatMap((c) => (c.tagName === 'p' ? [...c.children, { type: 'text', value: ' ' }] : [c]))
          .filter((c) => c.properties?.dataFootnoteBackref === undefined);
        notes.set(`#${li.properties.id}`, inline);
      });
      parent.children.splice(i, 1);
      return 'removed';
    });
    walk(tree, (node, parent, i) => {
      if (node.tagName !== 'sup') return;
      const ref = node.children.find((c) => c.properties?.dataFootnoteRef !== undefined);
      if (!ref || !notes.has(ref.properties.href)) return;
      const number = ref.children[0].value;
      parent.children.splice(i, 1,
        { type: 'element', tagName: 'sup', properties: { className: ['noteref'] }, children: [{ type: 'text', value: number }] },
        { type: 'element', tagName: 'span', properties: { className: ['sidenote'], role: 'note' }, children: [
          { type: 'element', tagName: 'span', properties: { className: ['noteref'] }, children: [{ type: 'text', value: `${number} ` }] },
          ...notes.get(ref.properties.href),
        ] });
      return 'skip';
    });
  };
}
