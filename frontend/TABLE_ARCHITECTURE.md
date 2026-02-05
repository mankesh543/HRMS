# Table Architecture Diagram

This document outlines the architecture for the `DataTable` component to ensure **Perfect Column Alignment** and a **Strict Sticky Header**.

## 1. Physical Structure

```mermaid
graph TD
    A[Page Container] --> B[DataTable Wrapper]
    B --> C[Horizontal Scroll Container (overflow-x: auto)]
    C --> D[Single Native HTML Table (table-auto)]
    
    D --> E[THead]
    D --> F[TBody]
    
    E --> G[TR]
    G --> H[TH Cells]
    
    subgraph Sticky Logic
    H -- "Position: Sticky" --> I["Top: 64px (Navbar Offset)"]
    H -- "Z-Index: 20" --> J[Stays Above Body]
    H -- "Bg: Primary-Subtle" --> K[Opaque Background]
    end
    
    F --> L[TR]
    L --> M[TD Cells]
    
    subgraph Data Content
    M -- "Whitespace: Nowrap" --> N[Keeps Single Line]
    M -- "Natural Width" --> O[Table Expands based on Content]
    end
```

## 2. Component Hierarchy (Implementation View)

```text
<DataTable Wrapper (relative, isolate)>
  └── <div class="overflow-x-auto scrollbar-thin">  <-- Handles horizontal scroll
        └── <table>                                <-- SINGLE TABLE (Guarantees Alignment)
              ├── <thead class="sticky top-[64px] z-20">
              │     └── <tr>
              │           └── <th class="sticky top-[64px] bg-white">Column Header</th>
              │     (Applying sticky to TH is the most robust way)
              ├── <colgroup>
              │     └── <col style="width: auto">  <-- Browser calculates optimal width
              └── <tbody>
                    └── <tr>
                          └── <td class="whitespace-nowrap">Cell Data</td>
```

## 3. Why this solves previous issues:

| Issue | Previous Approach (Split Table) | New Architecture (Single Table + TH Sticky) |
| :--- | :--- | :--- |
| **Alignment** | Header and Body were in different tables. Browser widths mismatched. | **PERFECT.** Both are in the same grid. They cannot misalign. |
| **Stickiness** | Needed complex JS scroll sync logic. | **NATIVE.** Pure CSS `sticky` behavior. Smooth and performance-efficient. |
| **Spacing** | Fixed widths caused content overlap or huge gaps. | **DYNAMIC.** `table-auto` lets the browser expand columns naturally for one-line content. |
| **Transparency** | Header rows looked messy while scrolling. | **CLEAN.** TH elements have a solid background color to mask underlying data. |

## 4. Key Styles to be Applied:

```css
/* Container */
.dt-wrapper {
  position: relative;
  border: 1px solid #ddd;
}

/* Headers */
.dt-th {
  position: sticky;
  top: 64px; /* Matches NAVBAR_HEIGHT */
  z-index: 10;
  background-color: var(--header-bg);
  white-space: nowrap;
}

/* Data Cells */
.dt-td {
  white-space: nowrap;
  vertical-align: middle;
}
```
