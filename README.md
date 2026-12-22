# STUDENT HUB — Student Record Management System Using Singly Linked List

An interactive Data Structures & Algorithms (DSA) mini-project that demonstrates a **Singly Linked List** implemented from scratch — both visually in the browser (`index.html`, `style.css`, `script.js`) and as a standalone **Standard C (C99/C11)** program (`student_linked_list.c`).

## Features

- **Dashboard:** Animated counters (`Total`, `CSE`, `ECE`, `Other`), live department distribution donut & bar charts, mini `HEAD → ... → NULL` preview, and recently added students.
- **Add Student:** Validated registration form with duplicate USN detection via traversal, live node preview card, and tail insertion animation.
- **View Students:** Dynamic table populated by traversing the linked list, with live search, department & semester filters, name sorting, edit modal, and delete confirmation with exact pointer-rewiring preview.
- **Search Student:** Linear node-by-node traversal by **USN** or **Name**, showing a step-by-step trace strip and matching node links (`Prev → Current → Next`).
- **Linked List Visualization:** Live synchronized `HEAD → [DATA | NEXT] → ... → NULL` canvas with animated arrows, `Traverse List`, `Insert Student`, `Delete Student`, `Reset Visualization`, pointer log, and **live C99/C11 code trace**.
- **About Project:** Conceptual guide, Big-O time complexity table, advantages/disadvantages, and built-in viewer to copy or download `student_linked_list.c`.
- **Persistence:** Serializes records by traversing nodes into `localStorage` (web) / `students.txt` (C) and reconstructs fresh linked list nodes on reload.

## Project Structure

```text
student-record-system/
├── index.html                               # Main dashboard & SPA views
├── style.css                                # Responsive light-blue/purple theme & animations
├── script.js                                # Pointer-based Node & StudentLinkedList engine
├── student_linked_list.c                    # Standalone Standard C (C99/C11) implementation
├── render.yaml                              # Render Static Site deployment blueprint
├── STUDENT_HUB_Project_Report_and_Guide.pdf # Project report & 5-minute viva guide
└── README.md
```

## Time Complexity

| Operation | Time Complexity |
|---|---|
| Insertion at beginning | `O(1)` |
| Insertion at end | `O(n)` |
| Searching | `O(n)` |
| Deletion by USN | `O(n)` |
| Traversal | `O(n)` |

## Run Locally

### Web Application
Open `index.html` directly in any browser, or run a local server:

```bash
python -m http.server 8085
```

Then visit `http://localhost:8085/`.

### C Program (C99/C11)

```bash
gcc -Wall -Wextra -std=c11 student_linked_list.c -o student_hub
./student_hub
```

On Windows with MinGW:

```powershell
gcc -Wall -Wextra -std=c11 student_linked_list.c -o student_hub.exe
.\student_hub.exe
```

## Deploy to Render (Free Static Site)

1. Push this folder to a **GitHub** repository.
2. Go to [render.com](https://render.com) → **New +** → **Static Site**.
3. Connect your GitHub repository.
4. Use these settings (or apply `render.yaml` via **Blueprint**):
   - **Build Command:** *(leave blank)*
   - **Publish Directory:** `.`
5. Click **Create Static Site** to get a permanent `https://...onrender.com` link that works on desktop and mobile anytime.

> **Note:** Browsers execute JavaScript natively, so the interactive dashboard runs a strict pointer-based mirror of the Singly Linked List (zero array methods inside list operations) while providing the complete C source file (`student_linked_list.c`) with `malloc()`, `free()`, and real `%p` heap addresses.
