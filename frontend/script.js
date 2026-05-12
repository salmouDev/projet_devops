async function loadNotes() {
    const res = await fetch('/api/notes');
    const data = await res.json();
    window._notes = data.map((n, i) => ({
        id: n.id || i,
        title: n.title,
        content: n.content,
        ts: n.createdAt ? new Date(n.createdAt).getTime() : Date.now()
    }));
    renderNotes();
}

async function addNote() {
    const title = document.getElementById('title').value.trim();
    const content = document.getElementById('content').value.trim();
    if (!title || !content) return;

    await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content })
    });

    document.getElementById('title').value = '';
    document.getElementById('content').value = '';
    loadNotes();
}

function deleteNote(id) {
    fetch('/api/notes/' + id, { method: 'DELETE' }).then(loadNotes);
}

function timeAgo(ts) {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return diff + 's ago';
    if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
    return Math.floor(diff / 86400) + 'd ago';
}

function getTag(title) {
    const t = title.toLowerCase();
    if (t.includes('docker') || t.includes('container')) return 'container';
    if (t.includes('kube') || t.includes('k8s')) return 'k8s';
    if (t.includes('github') || t.includes('git') || t.includes('ci')) return 'ci/cd';
    if (t.includes('terraform') || t.includes('infra')) return 'iac';
    if (t.includes('monitor') || t.includes('log')) return 'obs';
    return null;
}

function renderNotes() {
    const notes = window._notes || [];
    const q = (document.getElementById('search').value || '').toLowerCase();
    const filtered = notes.filter(n =>
        n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );

    document.getElementById('count').textContent = notes.length;

    const lastStat = document.getElementById('last-stat');
    if (notes.length > 0) {
        lastStat.style.display = '';
        const last = notes[notes.length - 1];
        document.getElementById('last-title').textContent =
            last.title.length > 12 ? last.title.slice(0, 12) + '…' : last.title;
    } else {
        lastStat.style.display = 'none';
    }

    const list = document.getElementById('list');
    if (filtered.length === 0) {
        list.innerHTML = `<div class="empty-state">
            <i class="ti ti-notes-off"></i>
            <p>${q ? 'No results for "' + q + '"' : 'No notes yet. Add your first one!'}</p>
        </div>`;
        return;
    }

    list.innerHTML = filtered.slice().reverse().map(n => {
        const tag = getTag(n.title);
        return `<div class="note-card">
            <div class="note-dot"></div>
            <div class="note-body">
                <div class="note-title">${n.title}${tag ? '<span class="tag">' + tag + '</span>' : ''}</div>
                <div class="note-content">${n.content}</div>
                <div class="note-meta">${timeAgo(n.ts)}</div>
            </div>
            <div class="note-actions">
                <button class="action-btn del" onclick="deleteNote(${n.id})" aria-label="Delete">
                    <i class="ti ti-trash"></i>
                </button>
            </div>
        </div>`;
    }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('content').addEventListener('keydown', e => {
        if (e.key === 'Enter') addNote();
    });
    loadNotes();
});