# Design Guidelines: Sistema Acadêmico de Teologia

## Design Approach

**System Selection**: Material Design principles with Linear-inspired clean aesthetics for administrative areas. This hybrid approach provides robust patterns for data-heavy interfaces while maintaining modern visual polish.

**Core Principle**: Professional, trustworthy, and efficient. This is an academic institution tool that must inspire confidence while prioritizing usability across all user roles (students, monitors, directors).

---

## Typography System

**Font Families**:
- **Primary**: Inter (via Google Fonts) - headings, UI elements, buttons
- **Secondary**: Inter - body text, forms, tables

**Hierarchy**:
- **Page Titles**: 2xl (36px), font-bold
- **Section Headers**: xl (24px), font-semibold  
- **Card Titles**: lg (18px), font-medium
- **Body Text**: base (16px), font-normal
- **Captions/Meta**: sm (14px), font-normal
- **Form Labels**: sm (14px), font-medium

---

## Layout System

**Spacing Scale**: Use Tailwind units of **2, 3, 4, 6, 8, 12, 16, 24** exclusively (e.g., p-4, gap-6, mt-8, py-12).

**Container Strategy**:
- **Public pages**: max-w-7xl, centered with px-6
- **Student portal**: max-w-6xl, centered with px-4
- **Admin panel**: Full-width with sidebar, content area max-w-7xl

**Grid Patterns**:
- **Course cards**: grid-cols-1 md:grid-cols-2 lg:grid-cols-3, gap-6
- **Dashboard stats**: grid-cols-1 md:grid-cols-2 lg:grid-cols-4, gap-4
- **Admin tables**: Full-width responsive tables with horizontal scroll on mobile

---

## Component Library

### Navigation

**Public Header**:
- Fixed top, backdrop-blur effect
- Logo (left), horizontal nav links (center), "Login" + "Matricular-se" buttons (right)
- Mobile: Hamburger menu expanding to full-screen overlay

**Student Portal Header**:
- Top bar with student name/avatar (right), breadcrumb navigation (left)
- "Perfil", "Disciplinas", "Pedidos", "Sair" links

**Admin Sidebar**:
- Left sidebar (w-64) with sections: Dashboard, Alunos, Disciplinas, Pedidos, Subnúcleos, Monitores, Diretoria
- Collapsible on mobile (overlay drawer)
- Active state with subtle background treatment

### Forms

**Input Fields**:
- Labels above inputs with required asterisk
- Inputs with border, rounded-lg, p-3
- Error states with red border and error message below
- Success states with green border

**Enrollment Form** (Public):
- Single column layout, max-w-2xl centered
- Grouped sections: Personal Info, Academic Info, Location
- Large submit button at bottom

**Course Selection** (Student):
- Filterable grid of course cards
- Each card shows: course name, level badge, price, description, "Solicitar" button

### Data Display

**Tables** (Admin):
- Striped rows for readability
- Sticky header on scroll
- Action buttons (edit, delete) in rightmost column
- Pagination at bottom

**Order Cards** (Student):
- Card layout showing: course name, date, amount, status badge, TXID
- Expandable details with QR code and copy-paste code
- Status badges: Yellow (Pendente), Green (Pago), Gray (Cancelado)

**Dashboard Stats**:
- Cards with large numbers, icon, label
- Examples: "Total de Alunos", "Pedidos Pendentes", "Disciplinas Ativas"

### Pix Payment Display

**Payment Page**:
- Two-column layout (md:) - QR code (left), instructions (right)
- Mobile: stacked vertically
- QR code: Large, centered, border with shadow
- Copy-paste code: Monospace font, copyable with button
- TXID: Highlighted with background, bold, larger text
- "Já paguei" button: Primary, full-width on mobile

### Buttons

**Primary**: Solid background, rounded-lg, px-6 py-3, font-medium
**Secondary**: Border only, rounded-lg, px-6 py-3
**Danger**: Used for delete/cancel actions
**Icon buttons**: Rounded-full, p-2 for compact actions

---

## Public Pages Structure

### Home Page
- **Hero Section**: 60vh, centered content with institution name, tagline, two CTAs ("Conheça o Curso", "Fazer Matrícula")
- **About Preview**: 3-column grid with icons - "Formação Sólida", "Comunidade", "Flexibilidade"
- **How it Works**: 4-step process with numbered cards
- **CTA Section**: Centered, large "Matricule-se Agora" button
- **Footer**: Multi-column - Quick Links, Contact Info, Social Media

### About Page
- **Header**: Full-width with page title
- **Mission/Vision**: Two-column text sections
- **Values**: 3-column cards with icons
- **Team**: Grid of director cards with photos, names, roles

### Enrollment Page
- **Header**: Page title with brief instructions
- **Form**: Single column, comprehensive enrollment form (as described above)
- **Success Modal**: Overlay confirming enrollment with next steps

---

## Student Portal Structure

### Dashboard
- **Welcome Banner**: Greeting with student name
- **Quick Stats**: 2-column cards - "Disciplinas Cursadas", "Pedidos Pendentes"
- **Recent Orders**: Table with latest 5 orders
- **Next Steps Card**: Contextual guidance (e.g., "Escolha sua próxima disciplina")

### Course Selection
- **Filter Bar**: Dropdown for level filter, search input
- **Course Grid**: 3-column grid of course cards (as described)
- **Empty State**: If no courses available for level

### Order History
- **Filter Tabs**: "Todos", "Pendentes", "Pagos", "Cancelados"
- **Order List**: Cards with expandable details for each order

---

## Admin Panel Structure

### Dashboard
- **Stats Row**: 4-column stats cards
- **Charts Section**: 2-column - "Pedidos por Mês" (line chart), "Alunos por Nível" (pie chart)
- **Recent Activity**: Table of latest system actions

### CRUD Pages
- **List View**: Data table with search, filter, "Adicionar" button (top-right)
- **Create/Edit Modal**: Overlay form with save/cancel buttons
- **Confirmation Dialogs**: For delete actions

---

## Images

**Home Hero**: Abstract image suggesting learning/community (books, students, light) with gradient overlay for text readability

**About Page**: Professional photo of theology classroom or study group

**Empty States**: Custom illustrations for "no courses yet", "no orders yet"

**Student Photos**: Circular avatars throughout (placeholders with initials if no photo)

No large imagery needed elsewhere - focus is on functional clarity.

---

## Interactions

- **Hover States**: Subtle scale (1.02) on cards, opacity on buttons
- **Focus States**: Ring outline for accessibility
- **Loading States**: Skeleton screens for tables, spinner for buttons
- **Transitions**: Fast (150ms) for micro-interactions
- **Modals**: Backdrop blur with fade-in animation