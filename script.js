/* ============================================================================
 * STUDENT HUB — Student Record Management System Using Singly Linked List
 *
 * Core Requirement:
 *   All student records are stored and managed inside a custom Singly Linked
 *   List (`Node` + `StudentLinkedList`) using explicit `head` and `next`
 *   pointers. Arrays are NOT used as primary storage, and built-in array
 *   methods are NOT used for linked list operations.
 *
 * C Programming Companion:
 *   See `student_linked_list.c` for the full standard C (C99/C11) edition
 *   using `struct Node*`, `malloc()`, `free()`, and `students.txt` storage.
 * ============================================================================ */

'use strict';

/* ---------- Storage Key & Constants ---------- */
const STORAGE_KEY = 'student_hub_sll_records_v1';
const DEPTS = ['CSE', 'ECE', 'ISE', 'AIML', 'ME', 'CIVIL'];
const DEPT_COLORS = {
    CSE: '#4f46e5',
    ECE: '#0ea5e9',
    ISE: '#2563eb',
    AIML: '#7c3aed',
    ME: '#f59e0b',
    CIVIL: '#10b981'
};

/* ---------- Sample Records (Loaded on First Launch Only) ---------- */
const SAMPLE_STUDENTS = [
    {
        name: 'Rahul',
        usn: '1BM23CS001',
        department: 'CSE',
        semester: 3,
        phone: '9876543210',
        email: 'rahul.cs23@studenthub.edu',
        attendance: 92.5
    },
    {
        name: 'Kiran',
        usn: '1BM23EC002',
        department: 'ECE',
        semester: 3,
        phone: '9845012345',
        email: 'kiran.ec23@studenthub.edu',
        attendance: 86.0
    },
    {
        name: 'Arun',
        usn: '1BM23IS003',
        department: 'ISE',
        semester: 5,
        phone: '9900112233',
        email: 'arun.is23@studenthub.edu',
        attendance: 79.5
    },
    {
        name: 'Priya',
        usn: '1BM23AI004',
        department: 'AIML',
        semester: 4,
        phone: '9741234567',
        email: 'priya.ai23@studenthub.edu',
        attendance: 94.0
    }
];

/* ---------- C Programming Source Snippets (Synced with student_linked_list.c) ---------- */
const C_CODE_SNIPPETS = {
    struct: `/* Student record stored inside each node */
typedef struct Student {
    char  name[64];
    char  usn[24];
    char  department[16];
    int   semester;
    char  phone[16];
    char  email[80];
    float attendance;
} Student;

/* Singly Linked List Node */
typedef struct Node {
    Student student;
    struct Node* next;   /* Points to next node or NULL */
} Node;

/* Linked List Wrapper */
typedef struct StudentLinkedList {
    Node* head;          /* Pointer to first node */
    int   size;          /* Total number of nodes */
} StudentLinkedList;

/* Allocate a node dynamically on the C heap */
Node* createNode(const Student* student) {
    Node* newNode = (Node*)malloc(sizeof(Node));
    if (newNode == NULL) return NULL;
    newNode->student = *student;
    newNode->next = NULL;
    return newNode;
}`,

    add: `/* Insert a new student node at the END of the list — O(n) */
int addStudent(StudentLinkedList* list, const Student* student) {
    /* Reject duplicate USN via linear traversal */
    if (searchStudent(list, student->usn) != NULL) {
        printf("[!] Duplicate USN '%s' already exists.\\n", student->usn);
        return 0;
    }

    Node* newNode = createNode(student);
    if (newNode == NULL) return 0;

    if (list->head == NULL) {
        /* Empty list: new node becomes HEAD */
        list->head = newNode;
    } else {
        /* Walk until current->next == NULL (tail node) */
        Node* current = list->head;
        while (current->next != NULL) {
            current = current->next;
        }
        current->next = newNode;
    }

    list->size++;
    return 1;
}`,

    delete: `/* Delete a student node by USN — O(n) */
int deleteStudent(StudentLinkedList* list, const char* usn) {
    if (list->head == NULL) return 0;

    Node* current = list->head;
    Node* prev = NULL;

    /* Case 1: Deleting the HEAD node */
    if (equalsIgnoreCase(current->student.usn, usn)) {
        list->head = current->next;
        free(current);       /* Release heap memory */
        list->size--;
        return 1;
    }

    /* Case 2: Find target node while tracking prev */
    while (current != NULL && !equalsIgnoreCase(current->student.usn, usn)) {
        prev = current;
        current = current->next;
    }

    if (current == NULL) return 0;  /* Reached NULL */

    /* Bypass target node and free its memory */
    prev->next = current->next;
    free(current);
    list->size--;
    return 1;
}`,

    search: `/* Linear search by USN from HEAD to NULL — O(n) */
Node* searchStudent(const StudentLinkedList* list, const char* usn) {
    Node* current = list->head;

    while (current != NULL) {
        if (equalsIgnoreCase(current->student.usn, usn)) {
            return current;  /* Found matching node */
        }
        current = current->next;
    }

    return NULL;             /* Not found — reached NULL */
}`,

    traverse: `/* Traverse and print every node with its heap address — O(n) */
void traverseList(const StudentLinkedList* list) {
    printf("HEAD (%p)", (void*)list->head);

    Node* current = list->head;
    int steps = 0;

    while (current != NULL) {
        printf("\\n  -> [ Node %d @ %p | %s | %s | next: %p ]",
               steps,
               (void*)current,
               current->student.usn,
               current->student.name,
               (void*)current->next);
        current = current->next;
        steps++;
    }

    printf("\\n  -> [ NULL ]\\n");
    printf("Nodes traversed: %d\\n", steps);
}`
};

/* ============================================================================
 * 1. SINGLY LINKED LIST DATA STRUCTURE (Built From Scratch)
 * ============================================================================ */

class Node {
    constructor(student) {
        this.student = student;
        this.next = null;
    }
}

class StudentLinkedList {
    constructor() {
        this.head = null;
        this.size = 0;
    }

    /**
     * Insert a new student node at the END (tail) of the list.
     * Time Complexity: O(n)
     */
    addStudent(student) {
        const normalizedUsn = String(student.usn || '').trim().toUpperCase();
        if (!normalizedUsn) {
            return { success: false, reason: 'USN is required.' };
        }

        // Prevent duplicate USNs by traversing existing nodes
        if (this.searchStudent(normalizedUsn) !== null) {
            return { success: false, reason: `Duplicate USN "${normalizedUsn}" already exists.` };
        }

        const record = {
            name: String(student.name || '').trim(),
            usn: normalizedUsn,
            department: String(student.department || '').trim().toUpperCase(),
            semester: Number(student.semester),
            phone: String(student.phone || '').trim(),
            email: String(student.email || '').trim(),
            attendance: Number(student.attendance)
        };

        const newNode = new Node(record);
        let prevUsn = null;
        let isHead = false;

        // Case 1: Empty list -> newNode becomes HEAD
        if (this.head === null) {
            this.head = newNode;
            isHead = true;
        } else {
            // Case 2: Traverse until the last node (where current.next === null)
            let current = this.head;
            while (current.next !== null) {
                current = current.next;
            }
            prevUsn = current.student.usn;
            current.next = newNode;
        }

        this.size += 1;
        return {
            success: true,
            node: newNode,
            isHead: isHead,
            prevUsn: prevUsn,
            index: this.size - 1
        };
    }

    /**
     * Delete a student node by USN.
     * Handles: empty list, HEAD node, single node, middle node, and tail node.
     * Time Complexity: O(n)
     */
    deleteStudent(usn) {
        const target = String(usn || '').trim().toUpperCase();

        // Empty list guard
        if (this.head === null) {
            return { success: false, reason: 'Linked list is empty (HEAD -> NULL).' };
        }

        let current = this.head;
        let prev = null;

        // Case 1: Target is the HEAD node
        if (current.student.usn.toUpperCase() === target) {
            const wasOnlyNode = current.next === null;
            const newHeadUsn = current.next ? current.next.student.usn : 'NULL';
            this.head = current.next;
            current.next = null; // detach deleted node
            this.size -= 1;

            return {
                success: true,
                deleted: current.student,
                deletedNode: current,
                deleteCase: wasOnlyNode ? 'only' : 'head',
                prevUsn: 'HEAD',
                nextUsn: newHeadUsn
            };
        }

        // Case 2: Traverse to locate target node while tracking `prev`
        while (current !== null && current.student.usn.toUpperCase() !== target) {
            prev = current;
            current = current.next;
        }

        // Not found (reached NULL)
        if (current === null) {
            return { success: false, reason: `Student with USN "${target}" not found.` };
        }

        const isTail = current.next === null;
        const nextUsn = current.next ? current.next.student.usn : 'NULL';

        // Rewire previous node's next pointer to bypass the deleted node
        prev.next = current.next;
        current.next = null;
        this.size -= 1;

        return {
            success: true,
            deleted: current.student,
            deletedNode: current,
            deleteCase: isTail ? 'tail' : 'middle',
            prevUsn: prev.student.usn,
            nextUsn: nextUsn
        };
    }

    /**
     * Search for a student by USN using linear pointer traversal.
     * Returns the student object if found, otherwise null.
     * Time Complexity: O(n)
     */
    searchStudent(usn) {
        const target = String(usn || '').trim().toUpperCase();
        let current = this.head;

        while (current !== null) {
            if (current.student.usn.toUpperCase() === target) {
                return current.student;
            }
            current = current.next;
        }

        return null;
    }

    /**
     * Update an existing student node's data by locating its USN via traversal.
     * Time Complexity: O(n)
     */
    updateStudent(usn, updatedData) {
        const target = String(usn || '').trim().toUpperCase();
        let current = this.head;
        let index = 0;

        while (current !== null) {
            if (current.student.usn.toUpperCase() === target) {
                // Keep USN unchanged as primary key
                current.student = {
                    name: String(updatedData.name).trim(),
                    usn: current.student.usn,
                    department: String(updatedData.department).trim().toUpperCase(),
                    semester: Number(updatedData.semester),
                    phone: String(updatedData.phone).trim(),
                    email: String(updatedData.email).trim(),
                    attendance: Number(updatedData.attendance)
                };
                return { success: true, node: current, student: current.student, index: index };
            }
            current = current.next;
            index += 1;
        }

        return { success: false, reason: `Student with USN "${target}" not found.` };
    }

    /**
     * Traverse the list from HEAD to NULL and return student records for UI rendering.
     * Note: Does not use array mutation methods (.push, .map, etc.).
     * Time Complexity: O(n)
     */
    displayStudents() {
        const records = [];
        let index = 0;
        let current = this.head;

        while (current !== null) {
            records[index] = current.student;
            index += 1;
            current = current.next;
        }

        return records;
    }

    /**
     * Count total nodes by actually traversing from HEAD to NULL.
     * Keeps `this.size` synchronized.
     * Time Complexity: O(n)
     */
    countStudents() {
        let count = 0;
        let current = this.head;

        while (current !== null) {
            count += 1;
            current = current.next;
        }

        this.size = count;
        return count;
    }

    /**
     * Traverse every node from HEAD to NULL, optionally invoking a callback
     * with (node, index, nextNode) at each step.
     * Time Complexity: O(n)
     */
    traverseList(callback) {
        let current = this.head;
        let index = 0;
        let visited = [];

        while (current !== null) {
            if (typeof callback === 'function') {
                callback(current, index, current.next);
            }
            visited[index] = current;
            current = current.next;
            index += 1;
        }

        return visited;
    }
}

/* ---------- Simulated C Heap Addresses (Without Polluting Node Class) ---------- */
const nodeAddressMap = new WeakMap();
let nextHeapAddress = 0x1000;

function getNodeAddress(node) {
    if (!node) return 'NULL';
    if (!nodeAddressMap.has(node)) {
        const hex = '0x' + nextHeapAddress.toString(16).toUpperCase();
        nodeAddressMap.set(node, hex);
        nextHeapAddress += 0x40; // simulate sizeof(Node) stride
    }
    return nodeAddressMap.get(node);
}

/* ---------- Application State ---------- */
const studentList = new StudentLinkedList();

const appState = {
    activeSection: 'dashboard',
    searchMode: 'usn',
    sortMode: 'list', // 'list' | 'asc' | 'desc'
    pendingDeleteUsn: null,
    traversalTimer: null,
    isTraversing: false,
    lastInsertedUsn: null,
    lastUpdatedUsn: null
};

/* ---------- LocalStorage Persistence (Serialize / Reconstruct) ---------- */
function saveLinkedListToStorage() {
    const serialized = [];
    let index = 0;

    // Serialize strictly by traversing the live Singly Linked List
    studentList.traverseList((node) => {
        serialized[index] = {
            name: node.student.name,
            usn: node.student.usn,
            department: node.student.department,
            semester: node.student.semester,
            phone: node.student.phone,
            email: node.student.email,
            attendance: node.student.attendance
        };
        index += 1;
    });

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
    } catch (err) {
        console.warn('Unable to save to localStorage:', err);
    }
}

function loadLinkedListFromStorage() {
    let raw = null;
    try {
        raw = localStorage.getItem(STORAGE_KEY);
    } catch (err) {
        raw = null;
    }

    // First launch: key does not exist yet -> populate the 4 sample records
    if (raw === null) {
        for (let i = 0; i < SAMPLE_STUDENTS.length; i += 1) {
            studentList.addStudent(SAMPLE_STUDENTS[i]);
        }
        saveLinkedListToStorage();
        return;
    }

    // Reconstruct the Singly Linked List node by node from stored JSON
    try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
            for (let i = 0; i < parsed.length; i += 1) {
                studentList.addStudent(parsed[i]);
            }
        }
    } catch (err) {
        console.warn('Corrupted localStorage data, restoring samples.', err);
        for (let i = 0; i < SAMPLE_STUDENTS.length; i += 1) {
            studentList.addStudent(SAMPLE_STUDENTS[i]);
        }
        saveLinkedListToStorage();
    }
}

function loadSamplesIntoList() {
    let addedCount = 0;
    for (let i = 0; i < SAMPLE_STUDENTS.length; i += 1) {
        const res = studentList.addStudent(SAMPLE_STUDENTS[i]);
        if (res.success) {
            addedCount += 1;
            appState.lastInsertedUsn = res.node.student.usn;
        }
    }
    if (addedCount > 0) {
        saveLinkedListToStorage();
        syncAllViews(`Loaded ${addedCount} sample student node(s) into the Singly Linked List.`);
        updateCTrace(
            'loadSampleStudents(&list)',
            `// Created ${addedCount} Node(s) via malloc() and linked via ->next\n` +
            `for (int i = 0; i < ${addedCount}; i++) {\n` +
            `    addStudent(&list, &samples[i]);\n}`
        );
        showToast('success', 'Samples Loaded', `${addedCount} sample student node(s) inserted.`);
    } else {
        showToast('info', 'Already Present', 'All 4 sample student USNs are already in the linked list.');
    }
}

/* ---------- Helper Utilities ---------- */
function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getInitials(name) {
    const clean = String(name || '').trim();
    if (!clean) return '?';
    const parts = clean.split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getTailNode() {
    let current = studentList.head;
    if (!current) return null;
    while (current.next !== null) {
        current = current.next;
    }
    return current;
}

function getPointerImpactForDelete(usn) {
    const target = String(usn || '').trim().toUpperCase();
    let current = studentList.head;
    let prev = null;

    while (current !== null) {
        if (current.student.usn.toUpperCase() === target) {
            if (prev === null) {
                if (current.next === null) {
                    return `Deleting ONLY node (${current.student.usn}): head = NULL; free(temp);`;
                }
                return `Deleting HEAD node (${current.student.usn}): head = head->next (${current.next.student.usn}); free(temp);`;
            }
            if (current.next === null) {
                return `Deleting TAIL node (${current.student.usn}): ${prev.student.usn}->next = NULL; free(temp);`;
            }
            return `Deleting middle node (${current.student.usn}): ${prev.student.usn}->next = ${current.next.student.usn}; free(temp);`;
        }
        prev = current;
        current = current.next;
    }
    return '';
}

function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
    }
}

/* ---------- Toast Notifications ---------- */
function showToast(type, title, message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const iconMap = {
        success: 'check-circle-2',
        error: 'alert-circle',
        info: 'info',
        warning: 'alert-triangle'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-icon"><i data-lucide="${iconMap[type] || 'info'}"></i></div>
        <div class="toast-content">
            <strong>${escapeHtml(title)}</strong>
            <span>${escapeHtml(message)}</span>
        </div>
    `;

    container.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 260);
    }, 3600);
}

/* ---------- Live C Code Trace Updater ---------- */
function updateCTrace(operationLabel, codeText) {
    const labelEl = document.getElementById('cTraceOpLabel');
    const codeEl = document.getElementById('cTraceCode');
    if (labelEl) labelEl.textContent = operationLabel;
    if (codeEl) codeEl.textContent = codeText;
}

/* ---------- Navigation & Sidebar ---------- */
const SECTION_TITLES = {
    dashboard: 'Dashboard',
    'add-student': 'Add Student',
    'view-students': 'View Students',
    'search-student': 'Search Student',
    visualize: 'Linked List Visualization',
    about: 'About Project'
};

function navigateTo(sectionId) {
    if (!SECTION_TITLES[sectionId]) return;

    stopTraversal();
    appState.activeSection = sectionId;

    const navItems = document.querySelectorAll('.nav-item');
    for (let i = 0; i < navItems.length; i += 1) {
        const item = navItems[i];
        item.classList.toggle('active', item.dataset.section === sectionId);
    }

    const sections = document.querySelectorAll('.page-section');
    for (let i = 0; i < sections.length; i += 1) {
        const sec = sections[i];
        sec.classList.toggle('active', sec.id === `section-${sectionId}`);
    }

    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) pageTitle.textContent = SECTION_TITLES[sectionId];

    // Close mobile sidebar drawer if open
    closeMobileSidebar();

    // Refresh visualization when entering it so animations play cleanly
    if (sectionId === 'visualize') {
        renderVisualization();
        appState.lastInsertedUsn = null;
        appState.lastUpdatedUsn = null;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    refreshIcons();
}

function openMobileSidebar() {
    document.getElementById('sidebar')?.classList.add('mobile-open');
    document.getElementById('sidebarBackdrop')?.classList.add('visible');
}

function closeMobileSidebar() {
    document.getElementById('sidebar')?.classList.remove('mobile-open');
    document.getElementById('sidebarBackdrop')?.classList.remove('visible');
}

/* ---------- Animated Number Counter ---------- */
function animateCounter(el, targetValue) {
    if (!el) return;
    const startValue = Number(el.dataset.count || 0);
    el.dataset.count = String(targetValue);

    if (startValue === targetValue) {
        el.textContent = String(targetValue);
        return;
    }

    const duration = 420;
    const startTime = performance.now();

    function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startValue + (targetValue - startValue) * eased);
        el.textContent = String(current);
        if (progress < 1) {
            requestAnimationFrame(step);
        } else {
            el.textContent = String(targetValue);
        }
    }

    requestAnimationFrame(step);
}

/* ---------- Global Pointer Status Sync ---------- */
function syncHeaderAndSidebarStatus() {
    const count = studentList.countStudents();
    const headText = studentList.head ? studentList.head.student.usn : 'NULL';

    const navBadge = document.getElementById('navStudentCount');
    const sidebarCount = document.getElementById('sidebarNodeCount');
    const sidebarHead = document.getElementById('sidebarHeadUsn');
    const topbarHead = document.getElementById('topbarHeadPointer');
    const previewTail = document.getElementById('previewTailUsn');

    if (navBadge) navBadge.textContent = String(count);
    if (sidebarCount) sidebarCount.textContent = String(count);
    if (sidebarHead) sidebarHead.textContent = headText;
    if (topbarHead) topbarHead.textContent = headText;

    const tail = getTailNode();
    if (previewTail) previewTail.textContent = tail ? tail.student.usn : 'NULL';
}

/* ---------- Dashboard Renderer ---------- */
function renderDashboard() {
    let total = 0;
    let cse = 0;
    let ece = 0;
    let other = 0;
    let sumAttendance = 0;

    const deptCounts = { CSE: 0, ECE: 0, ISE: 0, AIML: 0, ME: 0, CIVIL: 0 };
    const nodesSnapshot = [];

    // Traverse the live linked list to compute all statistics
    studentList.traverseList((node, index) => {
        const s = node.student;
        total += 1;
        sumAttendance += Number(s.attendance) || 0;
        nodesSnapshot[index] = s;

        if (deptCounts[s.department] !== undefined) {
            deptCounts[s.department] += 1;
        }

        if (s.department === 'CSE') {
            cse += 1;
        } else if (s.department === 'ECE') {
            ece += 1;
        } else {
            other += 1;
        }
    });

    animateCounter(document.getElementById('statTotal'), total);
    animateCounter(document.getElementById('statCSE'), cse);
    animateCounter(document.getElementById('statECE'), ece);
    animateCounter(document.getElementById('statOther'), other);

    const avgBadge = document.getElementById('avgAttendanceBadge');
    const avgVal = total > 0 ? (sumAttendance / total).toFixed(1) : '0';
    if (avgBadge) avgBadge.textContent = `Avg Att: ${avgVal}%`;

    const donutTotal = document.getElementById('donutTotal');
    if (donutTotal) donutTotal.textContent = String(total);

    // Build Donut Chart CSS conic-gradient
    const donutEl = document.getElementById('deptDonutChart');
    if (donutEl) {
        if (total === 0) {
            donutEl.style.background = 'conic-gradient(#dbeafe 0deg 360deg)';
        } else {
            let currentDeg = 0;
            const segments = [];
            for (let i = 0; i < DEPTS.length; i += 1) {
                const d = DEPTS[i];
                const cnt = deptCounts[d];
                if (cnt > 0) {
                    const span = (cnt / total) * 360;
                    const endDeg = currentDeg + span;
                    segments[segments.length] = `${DEPT_COLORS[d]} ${currentDeg.toFixed(1)}deg ${endDeg.toFixed(1)}deg`;
                    currentDeg = endDeg;
                }
            }
            donutEl.style.background = `conic-gradient(${segments.join(', ')})`;
        }
    }

    // Build Department Bar Chart
    const barList = document.getElementById('deptBarChart');
    if (barList) {
        let barsHtml = '';
        for (let i = 0; i < DEPTS.length; i += 1) {
            const d = DEPTS[i];
            const cnt = deptCounts[d];
            const pct = total > 0 ? Math.round((cnt / total) * 100) : 0;
            barsHtml += `
                <div class="dept-bar-row">
                    <div class="dept-bar-meta">
                        <span class="dept-bar-name">
                            <span class="dept-color-dot" style="background:${DEPT_COLORS[d]}"></span>
                            ${d}
                        </span>
                        <span class="dept-bar-count">${cnt} (${pct}%)</span>
                    </div>
                    <div class="dept-bar-track">
                        <div class="dept-bar-fill" style="width:${pct}%; background:${DEPT_COLORS[d]};"></div>
                    </div>
                </div>
            `;
        }
        barList.innerHTML = barsHtml;
    }

    // Render Mini Linked List Chain on Welcome Banner
    const miniChain = document.getElementById('dashboardMiniChain');
    if (miniChain) {
        let html = `<span class="mini-node mini-head">HEAD</span><span class="mini-arrow">→</span>`;
        const maxShown = Math.min(nodesSnapshot.length, 4);
        for (let i = 0; i < maxShown; i += 1) {
            html += `<span class="mini-node">${escapeHtml(nodesSnapshot[i].name)}</span><span class="mini-arrow">→</span>`;
        }
        if (nodesSnapshot.length > 4) {
            html += `<span class="mini-node">+${nodesSnapshot.length - 4} more</span><span class="mini-arrow">→</span>`;
        }
        html += `<span class="mini-node mini-null">NULL</span>`;
        miniChain.innerHTML = html;
    }

    // Render Recently Added Students (up to 4 latest from tail side)
    const recentContainer = document.getElementById('recentStudentsContainer');
    if (recentContainer) {
        if (nodesSnapshot.length === 0) {
            recentContainer.innerHTML = `
                <div class="empty-state" style="grid-column:1/-1; padding:28px 16px;">
                    <p>No students in the linked list yet (<code>HEAD → NULL</code>). Add your first student to populate the dashboard.</p>
                </div>
            `;
        } else {
            let cardsHtml = '';
            let shown = 0;
            for (let i = nodesSnapshot.length - 1; i >= 0 && shown < 4; i -= 1) {
                const s = nodesSnapshot[i];
                cardsHtml += `
                    <div class="recent-card">
                        <div class="recent-top">
                            <div class="avatar-circle">${escapeHtml(getInitials(s.name))}</div>
                            <div style="min-width:0;">
                                <div class="recent-name">${escapeHtml(s.name)}</div>
                                <div class="recent-usn">${escapeHtml(s.usn)}</div>
                            </div>
                        </div>
                        <div class="recent-meta">
                            <span class="dept-badge dept-${escapeHtml(s.department)}">${escapeHtml(s.department)}</span>
                            <span>Sem ${s.semester} • ${Number(s.attendance).toFixed(1)}%</span>
                        </div>
                    </div>
                `;
                shown += 1;
            }
            recentContainer.innerHTML = cardsHtml;
        }
    }
}

/* ---------- View All Students Table Renderer ---------- */
function renderStudentsTable() {
    const tbody = document.getElementById('studentsTableBody');
    const tableWrap = document.getElementById('studentsTableWrap');
    const emptyState = document.getElementById('tableEmptyState');
    const emptyTitle = document.getElementById('emptyStateTitle');
    const emptyDesc = document.getElementById('emptyStateDesc');
    const visibleCountEl = document.getElementById('visibleCount');
    const totalCountEl = document.getElementById('totalListCount');

    const query = (document.getElementById('tableSearchInput')?.value || '').trim().toLowerCase();
    const deptFilter = document.getElementById('filterDept')?.value || 'ALL';
    const semFilter = document.getElementById('filterSem')?.value || 'ALL';

    // Always retrieve fresh data by traversing the Singly Linked List
    const allStudents = studentList.displayStudents();
    const filtered = [];

    for (let i = 0; i < allStudents.length; i += 1) {
        const s = allStudents[i];
        const matchesDept = deptFilter === 'ALL' || s.department === deptFilter;
        const matchesSem = semFilter === 'ALL' || String(s.semester) === semFilter;
        const matchesQuery =
            query === '' ||
            s.name.toLowerCase().includes(query) ||
            s.usn.toLowerCase().includes(query) ||
            s.email.toLowerCase().includes(query) ||
            s.phone.toLowerCase().includes(query);

        if (matchesDept && matchesSem && matchesQuery) {
            filtered[filtered.length] = s;
        }
    }

    // Optional UI-only sorting by student name (never mutates linked list order)
    if (appState.sortMode === 'asc' || appState.sortMode === 'desc') {
        const dir = appState.sortMode === 'asc' ? 1 : -1;
        for (let i = 0; i < filtered.length - 1; i += 1) {
            for (let j = i + 1; j < filtered.length; j += 1) {
                if (filtered[i].name.localeCompare(filtered[j].name) * dir > 0) {
                    const tmp = filtered[i];
                    filtered[i] = filtered[j];
                    filtered[j] = tmp;
                }
            }
        }
    }

    if (totalCountEl) totalCountEl.textContent = String(allStudents.length);
    if (visibleCountEl) visibleCountEl.textContent = String(filtered.length);

    if (filtered.length === 0) {
        tableWrap?.classList.add('hidden');
        emptyState?.classList.remove('hidden');
        if (allStudents.length === 0) {
            if (emptyTitle) emptyTitle.textContent = 'Linked List is Empty';
            if (emptyDesc) emptyDesc.innerHTML = 'No student nodes exist (<code>HEAD → NULL</code>). Add a student or load sample records.';
        } else {
            if (emptyTitle) emptyTitle.textContent = 'No Matching Students';
            if (emptyDesc) emptyDesc.textContent = 'Try adjusting your search query, department, or semester filter.';
        }
        if (tbody) tbody.innerHTML = '';
        return;
    }

    tableWrap?.classList.remove('hidden');
    emptyState?.classList.add('hidden');

    let rowsHtml = '';
    for (let i = 0; i < filtered.length; i += 1) {
        const s = filtered[i];
        const att = Number(s.attendance);
        const attClass = att >= 85 ? 'att-high' : att >= 75 ? 'att-mid' : 'att-low';

        rowsHtml += `
            <tr>
                <td><span class="usn-code">${escapeHtml(s.usn)}</span></td>
                <td>
                    <div class="student-name-cell">
                        <div class="avatar-circle table-avatar">${escapeHtml(getInitials(s.name))}</div>
                        <div>
                            <strong>${escapeHtml(s.name)}</strong>
                            <span>${escapeHtml(s.email)}</span>
                        </div>
                    </div>
                </td>
                <td><span class="dept-badge dept-${escapeHtml(s.department)}">${escapeHtml(s.department)}</span></td>
                <td><span class="sem-badge">Sem ${s.semester}</span></td>
                <td class="mono" style="font-size:0.82rem;">${escapeHtml(s.phone)}</td>
                <td>
                    <div class="att-cell">
                        <div class="att-track">
                            <div class="att-fill ${attClass}" style="width:${Math.min(Math.max(att, 0), 100)}%;"></div>
                        </div>
                        <span class="att-pct">${att.toFixed(1)}%</span>
                    </div>
                </td>
                <td>
                    <div class="row-actions">
                        <button type="button" class="icon-btn icon-btn-edit" data-action="edit" data-usn="${escapeHtml(s.usn)}" title="Edit ${escapeHtml(s.name)}">
                            <i data-lucide="pencil"></i>
                        </button>
                        <button type="button" class="icon-btn icon-btn-delete" data-action="delete" data-usn="${escapeHtml(s.usn)}" title="Delete ${escapeHtml(s.name)}">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    if (tbody) tbody.innerHTML = rowsHtml;
    refreshIcons();
}

/* ---------- Linked List Visualization Renderer (Main Attraction) ---------- */
function renderVisualization(logMessage) {
    const stage = document.getElementById('llStage');
    const nodeCountEl = document.getElementById('vizNodeCount');
    const formulaEl = document.getElementById('vizFormulaNodes');
    const traversedEl = document.getElementById('vizTraversedCount');
    const logEl = document.getElementById('vizOperationLog');

    if (!stage) return;

    const nodes = studentList.traverseList();
    const total = nodes.length;

    if (nodeCountEl) nodeCountEl.textContent = String(total);
    if (traversedEl && !appState.isTraversing) {
        traversedEl.textContent = `0 / ${total}`;
    }
    if (logMessage && logEl) {
        logEl.textContent = logMessage;
    }

    // Update top formula strip
    if (formulaEl) {
        if (total === 0) {
            formulaEl.textContent = '(empty)';
        } else {
            const parts = [];
            for (let i = 0; i < total; i += 1) {
                parts[i] = `NODE ${i + 1}`;
            }
            formulaEl.textContent = parts.join(' → ');
        }
    }

    const headAddr = total > 0 ? getNodeAddress(nodes[0]) : 'NULL';
    let html = `
        <div class="ll-head-wrapper">
            <div class="ll-head-box" id="vizHeadBox">HEAD</div>
            <span class="ll-head-addr">${headAddr}</span>
        </div>
        <div class="ll-arrow" id="vizArrowHead">
            <div class="ll-arrow-line"></div>
        </div>
    `;

    for (let i = 0; i < total; i += 1) {
        const node = nodes[i];
        const s = node.student;
        const addr = getNodeAddress(node);
        const nextAddr = node.next ? getNodeAddress(node.next) : 'NULL';
        const isHead = i === 0;
        const isTail = node.next === null;
        const isNew = appState.lastInsertedUsn === s.usn;
        const isUpdated = appState.lastUpdatedUsn === s.usn;

        const cardClasses = ['ll-node-card'];
        if (isHead) cardClasses[cardClasses.length] = 'is-head-node';
        if (isNew) cardClasses[cardClasses.length] = 'is-inserting';
        if (isUpdated) cardClasses[cardClasses.length] = 'is-updating';

        let roleTags = `<span class="node-role-tag tag-index">Node ${i + 1}</span>`;
        if (isHead) roleTags += `<span class="node-role-tag tag-head">HEAD</span>`;
        if (isTail) roleTags += `<span class="node-role-tag tag-tail">TAIL</span>`;

        html += `
            <div class="ll-node-wrapper" data-node-usn="${escapeHtml(s.usn)}" data-node-index="${i}">
                <div class="ll-node-tags">${roleTags}</div>
                <div class="${cardClasses.join(' ')}" id="vizNodeCard-${i}">
                    <div class="ll-node-header">
                        <span>STRUCT NODE</span>
                        <span class="mono">${addr}</span>
                    </div>
                    <div class="ll-node-body">
                        <div class="ll-data-section">
                            <span class="ll-section-label">DATA</span>
                            <div class="ll-student-name" title="${escapeHtml(s.name)}">${escapeHtml(s.name)}</div>
                            <div class="ll-student-usn">${escapeHtml(s.usn)}</div>
                            <span class="dept-badge dept-${escapeHtml(s.department)}" style="width:fit-content;">${escapeHtml(s.department)}</span>
                        </div>
                        <div class="ll-next-section">
                            <span class="ll-next-label">NEXT</span>
                            <span class="ll-next-dot ${node.next ? '' : 'is-null-dot'}"></span>
                            <span class="ll-next-val">${nextAddr}</span>
                        </div>
                    </div>
                </div>
                <span class="ll-node-footer-meta">Sem ${s.semester} • ${Number(s.attendance).toFixed(1)}%</span>
            </div>
            <div class="ll-arrow" id="vizArrow-${i}">
                <div class="ll-arrow-line"></div>
            </div>
        `;
    }

    html += `
        <div class="ll-null-wrapper">
            <div class="ll-null-box" id="vizNullBox">NULL</div>
            <span class="ll-null-caption">End of List</span>
        </div>
    `;

    stage.innerHTML = html;

    // Auto-scroll right when a brand-new node was inserted at the tail
    if (appState.lastInsertedUsn) {
        const scrollArea = document.getElementById('vizScrollArea');
        if (scrollArea) {
            setTimeout(() => {
                scrollArea.scrollTo({ left: scrollArea.scrollWidth, behavior: 'smooth' });
            }, 80);
        }
    }
}

/* ---------- Animated Traversal Control ---------- */
function clearTraversalHighlights() {
    document.getElementById('vizHeadBox')?.classList.remove('is-active');
    document.getElementById('vizNullBox')?.classList.remove('is-reached');

    const arrows = document.querySelectorAll('.ll-arrow');
    for (let i = 0; i < arrows.length; i += 1) {
        arrows[i].classList.remove('is-active', 'is-passed');
    }

    const cards = document.querySelectorAll('.ll-node-card');
    for (let i = 0; i < cards.length; i += 1) {
        cards[i].classList.remove('is-current', 'is-visited');
    }
}

function stopTraversal() {
    if (appState.traversalTimer) {
        clearTimeout(appState.traversalTimer);
        appState.traversalTimer = null;
    }
    appState.isTraversing = false;
    const btn = document.getElementById('btnTraverseList');
    if (btn) btn.disabled = false;
}

function startTraversalAnimation() {
    stopTraversal();
    renderVisualization();
    clearTraversalHighlights();

    const nodes = studentList.traverseList();
    const total = nodes.length;
    const statusEl = document.getElementById('vizStatusText');
    const currentEl = document.getElementById('vizCurrentStudent');
    const traversedEl = document.getElementById('vizTraversedCount');
    const logEl = document.getElementById('vizOperationLog');
    const scrollArea = document.getElementById('vizScrollArea');
    const btn = document.getElementById('btnTraverseList');

    if (total === 0) {
        document.getElementById('vizHeadBox')?.classList.add('is-active');
        document.getElementById('vizArrowHead')?.classList.add('is-active');
        document.getElementById('vizNullBox')?.classList.add('is-reached');
        if (statusEl) statusEl.textContent = 'List is empty — HEAD points directly to NULL.';
        if (currentEl) currentEl.textContent = 'NULL';
        if (traversedEl) traversedEl.textContent = '0 / 0';
        if (logEl) logEl.textContent = 'HEAD -> NULL (0 nodes traversed).';
        updateCTrace(
            'traverseList(&list)',
            'Node* current = list->head;   // NULL\n// Loop skipped: 0 nodes traversed.'
        );
        showToast('info', 'Empty List', 'HEAD points directly to NULL.');
        return;
    }

    appState.isTraversing = true;
    if (btn) btn.disabled = true;

    // Step 0: Highlight HEAD pointer
    document.getElementById('vizHeadBox')?.classList.add('is-active');
    document.getElementById('vizArrowHead')?.classList.add('is-active');
    if (statusEl) statusEl.textContent = 'Starting at HEAD pointer...';
    if (currentEl) currentEl.textContent = 'HEAD';
    if (traversedEl) traversedEl.textContent = `0 / ${total}`;
    if (logEl) logEl.textContent = `current = list->head (${getNodeAddress(nodes[0])})`;
    updateCTrace(
        'traverseList(&list)',
        `Node* current = list->head;   // ${getNodeAddress(nodes[0])}\nwhile (current != NULL) {\n    visit(current);\n    current = current->next;\n}`
    );

    let stepIndex = 0;

    function visitNext() {
        if (!appState.isTraversing) return;

        // Mark previous node as visited
        if (stepIndex > 0) {
            const prevCard = document.getElementById(`vizNodeCard-${stepIndex - 1}`);
            prevCard?.classList.remove('is-current');
            prevCard?.classList.add('is-visited');
            const prevArrow = document.getElementById(`vizArrow-${stepIndex - 1}`);
            prevArrow?.classList.remove('is-active');
            prevArrow?.classList.add('is-passed');
        } else {
            document.getElementById('vizHeadBox')?.classList.remove('is-active');
            const headArrow = document.getElementById('vizArrowHead');
            headArrow?.classList.remove('is-active');
            headArrow?.classList.add('is-passed');
        }

        // Reached NULL terminator!
        if (stepIndex >= total) {
            document.getElementById('vizNullBox')?.classList.add('is-reached');
            if (statusEl) statusEl.textContent = `Traversal Complete — NULL has been reached!`;
            if (currentEl) currentEl.textContent = 'NULL';
            if (traversedEl) traversedEl.textContent = `${total} / ${total}`;
            if (logEl) logEl.textContent = `current == NULL. Finished traversing all ${total} node(s).`;
            updateCTrace(
                'traverseList(&list) // Complete',
                `current = NULL;               // End of list\nprintf("Nodes traversed: %d\\n", ${total});`
            );
            showToast('success', 'Traversal Complete', `Visited all ${total} node(s) and reached NULL.`);
            appState.isTraversing = false;
            if (btn) btn.disabled = false;
            appState.traversalTimer = null;
            return;
        }

        // Highlight active node and outgoing arrow
        const node = nodes[stepIndex];
        const card = document.getElementById(`vizNodeCard-${stepIndex}`);
        const arrow = document.getElementById(`vizArrow-${stepIndex}`);
        const addr = getNodeAddress(node);
        const nextAddr = node.next ? getNodeAddress(node.next) : 'NULL';

        card?.classList.add('is-current');
        arrow?.classList.add('is-active');

        if (card && scrollArea) {
            card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }

        if (statusEl) statusEl.textContent = `Visiting Node ${stepIndex + 1} of ${total}...`;
        if (currentEl) currentEl.textContent = `${node.student.name} (${node.student.usn})`;
        if (traversedEl) traversedEl.textContent = `${stepIndex + 1} / ${total}`;
        if (logEl) logEl.textContent = `Node ${stepIndex + 1} @ ${addr} | next -> ${nextAddr}`;
        updateCTrace(
            `traverseList() — Step ${stepIndex + 1}`,
            `// Visiting ${node.student.name} (${node.student.usn}) @ ${addr}\n` +
            `current = current->next;      // Next: ${nextAddr}`
        );

        stepIndex += 1;
        appState.traversalTimer = setTimeout(visitNext, 850);
    }

    appState.traversalTimer = setTimeout(visitNext, 700);
}

function resetVisualization() {
    stopTraversal();
    appState.lastInsertedUsn = null;
    appState.lastUpdatedUsn = null;
    clearTraversalHighlights();
    renderVisualization('Visualization reset — showing current live Singly Linked List.');

    const statusEl = document.getElementById('vizStatusText');
    const currentEl = document.getElementById('vizCurrentStudent');
    const traversedEl = document.getElementById('vizTraversedCount');
    const total = studentList.countStudents();

    if (statusEl) statusEl.textContent = 'Idle — Ready to inspect linked list';
    if (currentEl) currentEl.textContent = '—';
    if (traversedEl) traversedEl.textContent = `0 / ${total}`;

    const scrollArea = document.getElementById('vizScrollArea');
    if (scrollArea) scrollArea.scrollTo({ left: 0, behavior: 'smooth' });

    updateCTrace(
        'initList(&list)',
        `list->head = ${studentList.head ? getNodeAddress(studentList.head) : 'NULL'};\nlist->size = ${total};`
    );
    showToast('info', 'Visualization Reset', 'Highlights cleared and scrolled back to HEAD.');
}

/* ---------- Form Validation Helper ---------- */
function clearErrors(prefix) {
    const ids = ['Name', 'Usn', 'Dept', 'Sem', 'Phone', 'Email', 'Attendance'];
    for (let i = 0; i < ids.length; i += 1) {
        const errEl = document.getElementById(`err-${prefix}${ids[i]}`);
        if (errEl) {
            errEl.textContent = '';
            errEl.closest('.form-field')?.classList.remove('has-error');
        }
    }
}

function setFieldError(id, message) {
    const errEl = document.getElementById(`err-${id}`);
    if (errEl) {
        errEl.textContent = message;
        errEl.closest('.form-field')?.classList.add('has-error');
    }
}

function validateStudentData(data, prefix, checkDuplicateUsn) {
    clearErrors(prefix);
    let valid = true;

    if (!data.name || data.name.trim().length < 2) {
        setFieldError(`${prefix}Name`, 'Enter a valid name (at least 2 characters).');
        valid = false;
    }

    if (checkDuplicateUsn) {
        const cleanUsn = String(data.usn || '').trim().toUpperCase();
        if (!cleanUsn || cleanUsn.length < 4) {
            setFieldError(`${prefix}Usn`, 'Enter a valid USN / Roll Number.');
            valid = false;
        } else if (studentList.searchStudent(cleanUsn) !== null) {
            setFieldError(`${prefix}Usn`, `USN "${cleanUsn}" already exists in the linked list.`);
            valid = false;
        }
    }

    if (prefix === 'student' && !data.department) {
        setFieldError(`${prefix}Dept`, 'Please select a department.');
        valid = false;
    }

    const semNum = Number(data.semester);
    if (!data.semester || isNaN(semNum) || semNum < 1 || semNum > 8) {
        setFieldError(`${prefix}Sem`, 'Select a semester between 1 and 8.');
        valid = false;
    }

    if (!/^\d{10}$/.test(String(data.phone || '').trim())) {
        setFieldError(`${prefix}Phone`, 'Enter a valid 10-digit phone number.');
        valid = false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email || '').trim())) {
        setFieldError(`${prefix}Email`, 'Enter a valid email address.');
        valid = false;
    }

    const att = Number(data.attendance);
    if (data.attendance === '' || isNaN(att) || att < 0 || att > 100) {
        setFieldError(`${prefix}Attendance`, 'Attendance must be between 0 and 100.');
        valid = false;
    }

    return valid;
}

/* ---------- Live Add Form Preview ---------- */
function updateLiveNodePreview() {
    const name = (document.getElementById('studentName')?.value || '').trim() || 'Student Name';
    const usn = (document.getElementById('studentUsn')?.value || '').trim().toUpperCase() || 'USN / ROLL NO';
    const dept = document.getElementById('studentDept')?.value || 'DEPT';

    const pName = document.getElementById('previewName');
    const pUsn = document.getElementById('previewUsn');
    const pDept = document.getElementById('previewDept');

    if (pName) pName.textContent = name;
    if (pUsn) pUsn.textContent = usn;
    if (pDept) {
        pDept.textContent = dept;
        pDept.className = `dept-badge dept-${dept === 'DEPT' ? 'CSE' : dept}`;
    }
}

/* ---------- Sync All Views After Any Linked List Mutation ---------- */
function syncAllViews(vizLogMsg) {
    syncHeaderAndSidebarStatus();
    renderDashboard();
    renderStudentsTable();
    renderVisualization(vizLogMsg);
}

/* ---------- Handle Insertion (Shared by Add Form & Viz Modal) ---------- */
function handleInsertStudent(data) {
    const result = studentList.addStudent(data);
    if (!result.success) {
        showToast('error', 'Insertion Failed', result.reason);
        return false;
    }

    const newAddr = getNodeAddress(result.node);
    appState.lastInsertedUsn = result.node.student.usn;
    appState.lastUpdatedUsn = null;

    saveLinkedListToStorage();

    const logMsg = result.isHead
        ? `Inserted HEAD node ${result.node.student.usn} @ ${newAddr}. list->head = ${newAddr}`
        : `Inserted node ${result.node.student.usn} @ ${newAddr}. ${result.prevUsn}->next = ${newAddr}`;

    syncAllViews(logMsg);

    const cSnippet = result.isHead
        ? `Node* newNode = (Node*)malloc(sizeof(Node)); // ${newAddr}\n` +
          `newNode->next = NULL;\n` +
          `list->head = newNode;                         // First node!`
        : `Node* newNode = (Node*)malloc(sizeof(Node)); // ${newAddr}\n` +
          `// Traversed to tail (${result.prevUsn})\n` +
          `current->next = newNode;\n` +
          `newNode->next = NULL;`;

    updateCTrace(`addStudent(&list, "${result.node.student.usn}")`, cSnippet);

    showToast(
        'success',
        'Student Added',
        `${result.node.student.name} (${result.node.student.usn}) linked at Node ${result.index + 1}.`
    );

    // Clear insertion animation flag shortly after so future renders stay calm
    setTimeout(() => {
        if (appState.lastInsertedUsn === result.node.student.usn) {
            appState.lastInsertedUsn = null;
        }
    }, 1200);

    return true;
}

/* ---------- Modals ---------- */
function openModal(id) {
    document.getElementById(id)?.classList.add('open');
    document.getElementById(id)?.setAttribute('aria-hidden', 'false');
}

function closeModal(id) {
    document.getElementById(id)?.classList.remove('open');
    document.getElementById(id)?.setAttribute('aria-hidden', 'true');
}

function openEditModal(usn) {
    const student = studentList.searchStudent(usn);
    if (!student) {
        showToast('error', 'Not Found', `No student found with USN "${usn}".`);
        return;
    }

    clearErrors('edit');
    document.getElementById('editUsn').value = student.usn;
    document.getElementById('editModalUsnLabel').textContent = student.usn;
    document.getElementById('editName').value = student.name;
    document.getElementById('editDept').value = student.department;
    document.getElementById('editSem').value = String(student.semester);
    document.getElementById('editPhone').value = student.phone;
    document.getElementById('editEmail').value = student.email;
    document.getElementById('editAttendance').value = String(student.attendance);

    openModal('editModal');
}

function openDeleteModal(usn) {
    const student = studentList.searchStudent(usn);
    if (!student) {
        showToast('error', 'Not Found', `No student found with USN "${usn}".`);
        return;
    }

    appState.pendingDeleteUsn = student.usn;
    document.getElementById('deleteModalTitle').textContent = `Delete ${student.name}?`;
    document.getElementById('deleteModalDesc').innerHTML =
        `Remove <strong>${escapeHtml(student.name)}</strong> (<code class="mono">${escapeHtml(student.usn)}</code>) from the Singly Linked List? This cannot be undone.`;
    document.getElementById('deletePointerImpact').textContent = getPointerImpactForDelete(student.usn);

    openModal('deleteModal');
}

function executeDelete(usn) {
    if (!usn) return;
    stopTraversal();

    // Animate node disappearing inside the visualization if currently rendered
    const nodeWrapper = document.querySelector(`.ll-node-wrapper[data-node-usn="${CSS.escape(usn)}"]`);
    const performUnlink = () => {
        const res = studentList.deleteStudent(usn);
        if (!res.success) {
            showToast('error', 'Delete Failed', res.reason);
            return;
        }

        saveLinkedListToStorage();

        let logMsg = '';
        let cCode = '';
        if (res.deleteCase === 'head' || res.deleteCase === 'only') {
            logMsg = `Deleted HEAD node ${res.deleted.usn}. list->head updated to ${res.nextUsn}.`;
            cCode = `Node* temp = list->head;   // ${res.deleted.usn}\n` +
                    `list->head = temp->next;   // Now: ${res.nextUsn}\n` +
                    `free(temp);                // Heap memory freed`;
        } else {
            logMsg = `Deleted node ${res.deleted.usn}. ${res.prevUsn}->next updated to ${res.nextUsn}.`;
            cCode = `Node* temp = current;      // ${res.deleted.usn}\n` +
                    `prev->next = temp->next;   // ${res.prevUsn}->next = ${res.nextUsn}\n` +
                    `free(temp);                // Heap memory freed`;
        }

        syncAllViews(logMsg);
        updateCTrace(`deleteStudent(&list, "${res.deleted.usn}")`, cCode);
        showToast('success', 'Student Deleted', `${res.deleted.name} (${res.deleted.usn}) unlinked from the list.`);

        // If the search section was displaying this student, refresh note
        if (appState.activeSection === 'search-student') {
            const sr = document.getElementById('searchResultContainer');
            if (sr && sr.innerHTML.includes(res.deleted.usn)) {
                sr.innerHTML = `
                    <div class="search-placeholder glass-card">
                        <i data-lucide="trash-2"></i>
                        <h3>Node Deleted</h3>
                        <p><strong>${escapeHtml(res.deleted.name)}</strong> (${escapeHtml(res.deleted.usn)}) was removed from the Singly Linked List.</p>
                    </div>
                `;
                refreshIcons();
            }
        }
    };

    if (nodeWrapper && appState.activeSection === 'visualize') {
        nodeWrapper.classList.add('is-deleting');
        setTimeout(performUnlink, 520);
    } else {
        performUnlink();
    }
}

/* ---------- Search Student (Node-by-Node Traversal) ---------- */
function runStudentSearch(rawQuery) {
    const query = String(rawQuery || '').trim();
    const tracePanel = document.getElementById('searchTracePanel');
    const traceStrip = document.getElementById('searchTraceStrip');
    const traceSummary = document.getElementById('searchTraceSummary');
    const stepsBadge = document.getElementById('searchStepsBadge');
    const resultContainer = document.getElementById('searchResultContainer');

    if (!query) {
        showToast('warning', 'Empty Search', 'Please enter a USN or Student Name to search.');
        return;
    }

    const mode = appState.searchMode;
    const upperQuery = query.toUpperCase();
    const lowerQuery = query.toLowerCase();

    let current = studentList.head;
    let prev = null;
    let index = 0;
    let steps = 0;

    const matches = [];
    let traceHtml = '';

    // Linear node-by-node traversal across the Singly Linked List
    while (current !== null) {
        steps += 1;
        const s = current.student;
        const isMatch = mode === 'usn'
            ? s.usn.toUpperCase() === upperQuery
            : s.name.toLowerCase().includes(lowerQuery);

        traceHtml += `
            <div class="trace-node ${isMatch ? 'matched' : 'checked'}">
                <div class="tn-idx">Node ${index + 1}</div>
                <div class="tn-usn">${escapeHtml(s.usn)}</div>
                <div class="tn-state">${isMatch ? '✓ Match' : 'Checked'}</div>
            </div>
            <span class="trace-arrow">→</span>
        `;

        if (isMatch) {
            matches[matches.length] = {
                student: s,
                node: current,
                index: index,
                prevUsn: prev ? prev.student.usn : 'HEAD',
                nextUsn: current.next ? current.next.student.usn : 'NULL'
            };
            // USN is unique -> stop early on exact match!
            if (mode === 'usn') break;
        }

        prev = current;
        current = current.next;
        index += 1;
    }

    // If search reached NULL
    if (current === null) {
        traceHtml += `
            <div class="trace-node ${matches.length === 0 ? 'miss-end' : ''}">
                <div class="tn-idx">End</div>
                <div class="tn-usn">NULL</div>
                <div class="tn-state">${matches.length === 0 ? 'Not Found' : 'Complete'}</div>
            </div>
        `;
    }

    tracePanel?.classList.remove('hidden');
    if (traceStrip) traceStrip.innerHTML = traceHtml;
    if (stepsBadge) stepsBadge.textContent = `${steps} step${steps === 1 ? '' : 's'}`;
    if (traceSummary) {
        traceSummary.textContent = matches.length > 0
            ? `Found ${matches.length} matching node(s) after traversing ${steps} node(s) from HEAD.`
            : `Traversed ${steps} node(s) and reached NULL with no match for "${query}".`;
    }

    updateCTrace(
        mode === 'usn' ? `searchStudent(&list, "${upperQuery}")` : `searchByName(&list, "${query}")`,
        `Node* current = list->head;\n` +
        `// Traversed ${steps} node(s) -> ${matches.length > 0 ? 'MATCH FOUND' : 'NULL (not found)'}`
    );

    if (matches.length === 0) {
        resultContainer.innerHTML = `
            <div class="search-not-found">
                <i data-lucide="user-x"></i>
                <h3>No Student Found</h3>
                <p>No record matched <strong>"${escapeHtml(query)}"</strong> (${mode === 'usn' ? 'USN' : 'Name'}) after traversing the entire Singly Linked List to <code>NULL</code>.</p>
            </div>
        `;
        refreshIcons();
        return;
    }

    let cardsHtml = '<div class="search-multi-grid">';
    for (let i = 0; i < matches.length; i += 1) {
        const m = matches[i];
        const s = m.student;
        const addr = getNodeAddress(m.node);
        cardsHtml += `
            <article class="search-result-card">
                <div class="search-result-head">
                    <div class="sr-profile">
                        <div class="avatar-circle sr-avatar">${escapeHtml(getInitials(s.name))}</div>
                        <div>
                            <h3>${escapeHtml(s.name)}</h3>
                            <span class="usn-code">${escapeHtml(s.usn)}</span>
                        </div>
                    </div>
                    <div class="row-actions">
                        <span class="chip chip-green"><i data-lucide="check-circle-2"></i> Node #${m.index + 1} Match</span>
                        <button type="button" class="btn btn-soft btn-sm" data-action="edit" data-usn="${escapeHtml(s.usn)}">
                            <i data-lucide="pencil"></i> Edit
                        </button>
                        <button type="button" class="btn btn-danger-soft btn-sm" data-action="delete" data-usn="${escapeHtml(s.usn)}">
                            <i data-lucide="trash-2"></i> Delete
                        </button>
                    </div>
                </div>
                <div class="sr-details-grid">
                    <div class="sr-detail-box">
                        <span>Department</span>
                        <strong>${escapeHtml(s.department)}</strong>
                    </div>
                    <div class="sr-detail-box">
                        <span>Semester</span>
                        <strong>Semester ${s.semester}</strong>
                    </div>
                    <div class="sr-detail-box">
                        <span>Attendance</span>
                        <strong>${Number(s.attendance).toFixed(1)}%</strong>
                    </div>
                    <div class="sr-detail-box">
                        <span>Phone Number</span>
                        <strong class="mono">${escapeHtml(s.phone)}</strong>
                    </div>
                    <div class="sr-detail-box">
                        <span>Email Address</span>
                        <strong>${escapeHtml(s.email)}</strong>
                    </div>
                    <div class="sr-detail-box">
                        <span>Node Address (C %p)</span>
                        <strong class="mono">${addr}</strong>
                    </div>
                </div>
                <div class="sr-pointer-bar mono">
                    <span>Prev Link: <strong>${escapeHtml(m.prevUsn)}</strong></span>
                    <span>→ Current: <strong>${escapeHtml(s.usn)}</strong></span>
                    <span>→ Next Pointer: <strong>${escapeHtml(m.nextUsn)}</strong></span>
                </div>
            </article>
        `;
    }
    cardsHtml += '</div>';
    resultContainer.innerHTML = cardsHtml;
    refreshIcons();
}

/* ---------- C Source Viewer Tabs (About Project) ---------- */
function renderCCodeTab(tabKey) {
    const viewer = document.getElementById('cCodeViewer');
    if (viewer && C_CODE_SNIPPETS[tabKey]) {
        viewer.textContent = C_CODE_SNIPPETS[tabKey];
    }
}

/* ---------- Event Listeners ---------- */
function bindEvents() {
    // Sidebar navigation buttons
    const navItems = document.querySelectorAll('.nav-item');
    for (let i = 0; i < navItems.length; i += 1) {
        navItems[i].addEventListener('click', () => {
            navigateTo(navItems[i].dataset.section);
        });
    }

    // Any element with data-goto navigates cleanly
    document.addEventListener('click', (e) => {
        const gotoEl = e.target.closest('[data-goto]');
        if (gotoEl) {
            navigateTo(gotoEl.dataset.goto);
            return;
        }

        const brand = e.target.closest('[data-nav]');
        if (brand) {
            e.preventDefault();
            navigateTo(brand.dataset.nav);
            return;
        }

        // Row action buttons (Edit / Delete) in Table & Search Results
        const actionBtn = e.target.closest('[data-action]');
        if (actionBtn) {
            const action = actionBtn.dataset.action;
            const usn = actionBtn.dataset.usn;
            if (action === 'edit') openEditModal(usn);
            if (action === 'delete') openDeleteModal(usn);
            return;
        }

        // Modal close buttons
        const closeBtn = e.target.closest('[data-close-modal]');
        if (closeBtn) {
            closeModal(closeBtn.dataset.closeModal);
        }
    });

    // Close modals by clicking the overlay backdrop
    const overlays = document.querySelectorAll('.modal-overlay');
    for (let i = 0; i < overlays.length; i += 1) {
        overlays[i].addEventListener('click', (e) => {
            if (e.target === overlays[i]) {
                closeModal(overlays[i].id);
            }
        });
    }

    // Close modals with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const openModals = document.querySelectorAll('.modal-overlay.open');
            for (let i = 0; i < openModals.length; i += 1) {
                closeModal(openModals[i].id);
            }
        }
    });

    // Collapsible Sidebar (Desktop) & Mobile Menu
    document.getElementById('sidebarCollapseBtn')?.addEventListener('click', () => {
        document.getElementById('appShell')?.classList.toggle('sidebar-collapsed');
    });
    document.getElementById('mobileMenuBtn')?.addEventListener('click', openMobileSidebar);
    document.getElementById('sidebarBackdrop')?.addEventListener('click', closeMobileSidebar);

    // Attendance range slider sync
    const attRange = document.getElementById('studentAttendanceRange');
    const attNum = document.getElementById('studentAttendance');
    const attPreview = document.getElementById('addAttendancePreview');

    attRange?.addEventListener('input', () => {
        if (attNum) attNum.value = attRange.value;
        if (attPreview) attPreview.textContent = `${attRange.value}%`;
    });
    attNum?.addEventListener('input', () => {
        const val = Math.min(Math.max(Number(attNum.value) || 0, 0), 100);
        if (attRange) attRange.value = String(val);
        if (attPreview) attPreview.textContent = `${val}%`;
    });

    // Live Node Preview on Add Student form
    document.getElementById('studentName')?.addEventListener('input', updateLiveNodePreview);
    document.getElementById('studentUsn')?.addEventListener('input', updateLiveNodePreview);
    document.getElementById('studentDept')?.addEventListener('change', updateLiveNodePreview);

    // Add Student Form Submit
    document.getElementById('addStudentForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('studentName').value,
            usn: document.getElementById('studentUsn').value.trim().toUpperCase(),
            department: document.getElementById('studentDept').value,
            semester: document.getElementById('studentSem').value,
            phone: document.getElementById('studentPhone').value,
            email: document.getElementById('studentEmail').value,
            attendance: document.getElementById('studentAttendance').value
        };

        if (!validateStudentData(data, 'student', true)) {
            showToast('error', 'Validation Error', 'Please fix the highlighted fields before adding.');
            return;
        }

        if (handleInsertStudent(data)) {
            e.target.reset();
            if (attRange) attRange.value = '85';
            if (attNum) attNum.value = '85';
            if (attPreview) attPreview.textContent = '85%';
            clearErrors('student');
            updateLiveNodePreview();
        }
    });

    // Clear Add Form Button
    document.getElementById('clearAddFormBtn')?.addEventListener('click', () => {
        document.getElementById('addStudentForm')?.reset();
        if (attRange) attRange.value = '85';
        if (attNum) attNum.value = '85';
        if (attPreview) attPreview.textContent = '85%';
        clearErrors('student');
        updateLiveNodePreview();
    });

    // Table Filters & Sorting
    document.getElementById('tableSearchInput')?.addEventListener('input', renderStudentsTable);
    document.getElementById('filterDept')?.addEventListener('change', renderStudentsTable);
    document.getElementById('filterSem')?.addEventListener('change', renderStudentsTable);

    document.getElementById('sortNameBtn')?.addEventListener('click', () => {
        const label = document.getElementById('sortNameLabel');
        if (appState.sortMode === 'list') {
            appState.sortMode = 'asc';
            if (label) label.textContent = 'Name: A → Z';
        } else if (appState.sortMode === 'asc') {
            appState.sortMode = 'desc';
            if (label) label.textContent = 'Name: Z → A';
        } else {
            appState.sortMode = 'list';
            if (label) label.textContent = 'Order: Linked List';
        }
        renderStudentsTable();
    });

    document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
        const s = document.getElementById('tableSearchInput');
        const d = document.getElementById('filterDept');
        const sem = document.getElementById('filterSem');
        const label = document.getElementById('sortNameLabel');
        if (s) s.value = '';
        if (d) d.value = 'ALL';
        if (sem) sem.value = 'ALL';
        appState.sortMode = 'list';
        if (label) label.textContent = 'Order: Linked List';
        renderStudentsTable();
    });

    document.getElementById('loadSampleBtnTable')?.addEventListener('click', loadSamplesIntoList);
    document.getElementById('emptyLoadSamplesBtn')?.addEventListener('click', loadSamplesIntoList);

    // Edit Student Form Submit
    document.getElementById('editStudentForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const usn = document.getElementById('editUsn').value;
        const updatedData = {
            name: document.getElementById('editName').value,
            department: document.getElementById('editDept').value,
            semester: document.getElementById('editSem').value,
            phone: document.getElementById('editPhone').value,
            email: document.getElementById('editEmail').value,
            attendance: document.getElementById('editAttendance').value
        };

        if (!validateStudentData(updatedData, 'edit', false)) {
            showToast('error', 'Validation Error', 'Please correct the invalid fields.');
            return;
        }

        const res = studentList.updateStudent(usn, updatedData);
        if (!res.success) {
            showToast('error', 'Update Failed', res.reason);
            return;
        }

        appState.lastUpdatedUsn = usn;
        appState.lastInsertedUsn = null;
        saveLinkedListToStorage();
        closeModal('editModal');

        syncAllViews(`Updated node ${usn} (${res.student.name}) in place at Node ${res.index + 1}.`);
        updateCTrace(
            `updateStudent(&list, "${usn}")`,
            `Node* target = searchStudent(&list, "${usn}");\n` +
            `strcpy(target->student.name, "${res.student.name}");\n` +
            `target->student.semester = ${res.student.semester};\n` +
            `target->student.attendance = ${res.student.attendance.toFixed(1)}f;`
        );
        showToast('success', 'Student Updated', `${res.student.name} (${usn}) updated successfully.`);

        setTimeout(() => {
            if (appState.lastUpdatedUsn === usn) appState.lastUpdatedUsn = null;
        }, 1800);
    });

    // Confirm Delete Modal Button
    document.getElementById('confirmDeleteBtn')?.addEventListener('click', () => {
        const usn = appState.pendingDeleteUsn;
        appState.pendingDeleteUsn = null;
        closeModal('deleteModal');
        executeDelete(usn);
    });

    // Search Mode Tabs
    const modeTabs = document.querySelectorAll('.mode-tab');
    for (let i = 0; i < modeTabs.length; i += 1) {
        modeTabs[i].addEventListener('click', () => {
            appState.searchMode = modeTabs[i].dataset.searchMode;
            for (let j = 0; j < modeTabs.length; j += 1) {
                const isAct = modeTabs[j] === modeTabs[i];
                modeTabs[j].classList.toggle('active', isAct);
                modeTabs[j].setAttribute('aria-selected', String(isAct));
            }
            const input = document.getElementById('searchQueryInput');
            if (input) {
                input.placeholder = appState.searchMode === 'usn'
                    ? 'Enter USN (e.g., 1BM23EC002)'
                    : 'Enter Student Name (e.g., Priya)';
            }
            const hints = document.getElementById('searchHints');
            if (hints) {
                if (appState.searchMode === 'usn') {
                    hints.innerHTML = `
                        <span>Try:</span>
                        <button type="button" class="hint-chip" data-sample-search="1BM23CS001">1BM23CS001</button>
                        <button type="button" class="hint-chip" data-sample-search="1BM23EC002">1BM23EC002</button>
                        <button type="button" class="hint-chip" data-sample-search="1BM23AI004">1BM23AI004</button>
                    `;
                } else {
                    hints.innerHTML = `
                        <span>Try:</span>
                        <button type="button" class="hint-chip" data-sample-search="Rahul">Rahul</button>
                        <button type="button" class="hint-chip" data-sample-search="Arun">Arun</button>
                        <button type="button" class="hint-chip" data-sample-search="Priya">Priya</button>
                    `;
                }
            }
        });
    }

    // Hint chip clicks in Search
    document.getElementById('searchHints')?.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-sample-search]');
        if (!chip) return;
        const val = chip.dataset.sampleSearch;
        const input = document.getElementById('searchQueryInput');
        if (input) input.value = val;
        runStudentSearch(val);
    });

    // Search Form Submit & Clear
    document.getElementById('searchStudentForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        runStudentSearch(document.getElementById('searchQueryInput')?.value);
    });

    document.getElementById('clearSearchBtn')?.addEventListener('click', () => {
        const input = document.getElementById('searchQueryInput');
        if (input) input.value = '';
        document.getElementById('searchTracePanel')?.classList.add('hidden');
        document.getElementById('searchResultContainer').innerHTML = `
            <div class="search-placeholder glass-card">
                <i data-lucide="compass"></i>
                <h3>Ready to Traverse</h3>
                <p>Enter a USN or Student Name above to watch the Singly Linked List search from <code>HEAD</code> until a match is found or <code>NULL</code> is reached.</p>
            </div>
        `;
        refreshIcons();
    });

    // Visualization Controls
    document.getElementById('btnTraverseList')?.addEventListener('click', startTraversalAnimation);
    document.getElementById('btnVizReset')?.addEventListener('click', resetVisualization);

    document.getElementById('btnVizInsert')?.addEventListener('click', () => {
        clearErrors('viz');
        document.getElementById('vizInsertForm')?.reset();
        const att = document.getElementById('vizAttendance');
        if (att) att.value = '90';
        openModal('vizInsertModal');
    });

    document.getElementById('vizInsertForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('vizName').value,
            usn: document.getElementById('vizUsn').value.trim().toUpperCase(),
            department: document.getElementById('vizDept').value,
            semester: document.getElementById('vizSem').value,
            phone: document.getElementById('vizPhone').value,
            email: document.getElementById('vizEmail').value,
            attendance: document.getElementById('vizAttendance').value
        };

        if (!validateStudentData(data, 'viz', true)) {
            showToast('error', 'Validation Error', 'Please fix the highlighted fields.');
            return;
        }

        if (handleInsertStudent(data)) {
            closeModal('vizInsertModal');
        }
    });

    document.getElementById('btnVizDelete')?.addEventListener('click', () => {
        const records = studentList.displayStudents();
        if (records.length === 0) {
            showToast('warning', 'Empty List', 'There are no nodes left to delete.');
            return;
        }

        const select = document.getElementById('vizDeleteSelect');
        if (select) {
            let options = '';
            for (let i = 0; i < records.length; i += 1) {
                const s = records[i];
                options += `<option value="${escapeHtml(s.usn)}">Node ${i + 1}: ${escapeHtml(s.name)} (${escapeHtml(s.usn)})</option>`;
            }
            select.innerHTML = options;
        }
        openModal('vizDeletePickerModal');
    });

    document.getElementById('vizDeletePickerForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const usn = document.getElementById('vizDeleteSelect')?.value;
        closeModal('vizDeletePickerModal');
        if (usn) openDeleteModal(usn);
    });

    // C Source Code Tabs & Copy Button (About Project)
    const cTabs = document.querySelectorAll('.c-tab');
    for (let i = 0; i < cTabs.length; i += 1) {
        cTabs[i].addEventListener('click', () => {
            for (let j = 0; j < cTabs.length; j += 1) {
                cTabs[j].classList.toggle('active', cTabs[j] === cTabs[i]);
            }
            renderCCodeTab(cTabs[i].dataset.cTab);
        });
    }

    document.getElementById('copyCCodeBtn')?.addEventListener('click', async () => {
        const code = document.getElementById('cCodeViewer')?.textContent || '';
        try {
            await navigator.clipboard.writeText(code);
            showToast('success', 'Copied!', 'C code snippet copied to clipboard.');
        } catch (err) {
            showToast('info', 'Copy Ready', 'Select the code inside the viewer to copy it.');
        }
    });
}

/* ---------- Initialize Application ---------- */
function initApp() {
    loadLinkedListFromStorage();
    bindEvents();
    renderCCodeTab('struct');
    updateLiveNodePreview();

    const total = studentList.countStudents();
    const headAddr = studentList.head ? getNodeAddress(studentList.head) : 'NULL';
    syncAllViews(`Initialized StudentLinkedList with ${total} node(s). head = ${headAddr}`);
    updateCTrace(
        'initList(&list)',
        `list->head = ${headAddr};\nlist->size = ${total};\n// Ready: Insert, Search, Update, Delete & Traverse`
    );

    // Subtle skeleton fade-out for polished dashboard entrance
    const skeleton = document.getElementById('loadingSkeleton');
    if (skeleton) {
        skeleton.classList.remove('hidden');
        document.getElementById('mainContent').style.display = 'none';
        setTimeout(() => {
            skeleton.classList.add('hidden');
            document.getElementById('mainContent').style.display = 'block';
            refreshIcons();
        }, 280);
    } else {
        refreshIcons();
    }
}

document.addEventListener('DOMContentLoaded', initApp);
