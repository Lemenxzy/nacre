// Keep column names available next to each value when a prop row stacks on a phone.
export function apiTables() {
  return (tree) => {
    let api = false
    for (const node of tree.children) {
      if (node.tagName === 'h2') api = node.children.some((child) => child.value === 'API')
      if (!api || node.tagName !== 'table') continue
      const head = node.children.find((child) => child.tagName === 'thead')
      const body = node.children.find((child) => child.tagName === 'tbody')
      const labels = head?.children.find((child) => child.tagName === 'tr')?.children
        .filter((child) => child.tagName === 'th').map((cell) => cell.children[0]?.value)
      if (!body || labels?.length !== 4) continue
      node.properties.className = ['nacre-api-table']
      node.properties.role = 'table'
      for (const row of body.children.filter((child) => child.tagName === 'tr')) {
        row.properties.role = 'row'
        row.children.filter((cell) => cell.tagName === 'td').forEach((cell, index) => {
          cell.properties.role = 'cell'
          cell.properties.dataLabel = labels[index]
        })
      }
    }
  }
}
