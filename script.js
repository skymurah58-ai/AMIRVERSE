const cursor = document.querySelector('.cursor');
const dot = document.querySelector('.cursor-dot');
let mx = 0, my = 0, cx = 0, cy = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.left = mx + 'px'; dot.style.top = my + 'px'; });
function loop() { cx += (mx - cx) * .15; cy += (my - cy) * .15; cursor.style.left = cx + 'px'; cursor.style.top = cy + 'px'; requestAnimationFrame(loop); }
loop();

const toggle = document.querySelector('.menu-toggle');
const links = document.querySelector('.nav-links');
toggle.addEventListener('click', () => links.classList.toggle('open'));
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

const obs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
}, { threshold: .15 });
document.querySelectorAll('.proj, .thought, .tl-item, .lead-card, .exp-card').forEach(el => obs.observe(el));

document.querySelectorAll('[data-tilt]').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5;
    const y = (e.clientY - r.top) / r.height - .5;
    card.style.transform = `perspective(800px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-8px)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

const sections = document.querySelectorAll('section');
window.addEventListener('scroll', () => {
  let cur = '';
  sections.forEach(s => { if (scrollY >= s.offsetTop - 200) cur = s.id; });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.style.color = a.getAttribute('href') === '#' + cur ? 'var(--electric)' : '';
  });
});

// Edit mode (owner only)
const editToggle = document.getElementById('editToggle');
let editMode = false;
function showEditToggle() { if (isOwner) editToggle.style.display = 'inline-block'; }
showEditToggle();
// override requireOwner to also show toggle
const _origRequire = requireOwner;
// patch: after owner login show toggle
const origRequireOwner = requireOwner;
// redefine by wrapping calls not needed; instead hook
function enableOwnerUI(){ isOwner=true; sessionStorage.setItem('amirverse_owner','1'); editToggle.style.display='inline-block'; changePhotoBtn.style.display='inline-block'; addBtn.style.display='inline-block'; }
// replace requireOwner usage: call enableOwnerUI on success
// We'll monkeypatch by redefining requireOwner
function requireOwner2(){
  if (isOwner) return true;
  const p = prompt('Owner password:');
  if (p === OWNER_PASSWORD){ enableOwnerUI(); return true; }
  alert('Access denied.'); return false;
}
// replace global reference used? functions called by name requireOwner; redefine
window.requireOwner = requireOwner2;
// alias
function requireOwner(){ return requireOwner2(); }

editToggle.addEventListener('click', () => {
  editMode = !editMode;
  editToggle.textContent = editMode ? 'Save & Exit' : 'Edit Mode';
  document.querySelectorAll('[data-edit]').forEach(el => {
    el.contentEditable = editMode ? 'true' : 'false';
    if (editMode) el.style.outline = '2px dashed var(--electric)';
    else { el.style.outline = ''; }
  });
  if (!editMode) {
    // save
    document.querySelectorAll('[data-edit]').forEach(el => {
      localStorage.setItem('edit_'+el.dataset.edit, el.innerHTML);
    });
  }
});
// restore saved edits
document.querySelectorAll('[data-edit]').forEach(el => {
  const saved = localStorage.getItem('edit_'+el.dataset.edit);
  if (saved) el.innerHTML = saved;
});
const OWNER_PASSWORD = 'amirverse2026';
let isOwner = sessionStorage.getItem('amirverse_owner') === '1';
function requireOwner() {
  if (isOwner) return true;
  const p = prompt('Owner password:');
  if (p === OWNER_PASSWORD) { isOwner = true; sessionStorage.setItem('amirverse_owner','1'); return true; }
  alert('Access denied.');
  return false;
}

const GAL_KEY = 'amirverse_gallery';
let gallery = JSON.parse(localStorage.getItem(GAL_KEY) || '[]');
const grid = document.getElementById('galleryGrid');
const catSel = document.getElementById('galCat');
const fileInput = document.getElementById('fileInput');
const addBtn = document.getElementById('addPhotoBtn');

function renderGallery() {
  const cat = catSel.value;
  grid.innerHTML = '';
  gallery.filter(g => cat === 'all' || g.cat === cat).forEach(g => {
    const div = document.createElement('div');
    div.className = 'gallery-item';
    div.innerHTML = `<img src="${g.src}" alt=""><span class="gal-label">${g.cat}</span>`;
    div.addEventListener('click', () => {
      if (!requireOwner()) return;
      if (confirm('Remove this photo?')) {
        gallery = gallery.filter(x => x.id !== g.id);
        localStorage.setItem(GAL_KEY, JSON.stringify(gallery));
        renderGallery();
      }
    });
    grid.appendChild(div);
  });
}
catSel.addEventListener('change', renderGallery);
addBtn.addEventListener('click', () => {
  if (!requireOwner()) return;
  fileInput.click();
});
fileInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const cat = catSel.value === 'all' ? 'personal' : catSel.value;
  const reader = new FileReader();
  reader.onload = ev => {
    gallery.push({ id: Date.now(), cat, src: ev.target.result });
    localStorage.setItem(GAL_KEY, JSON.stringify(gallery));
    renderGallery();
  };
  reader.readAsDataURL(file);
  fileInput.value = '';
});
renderGallery();

if (!isOwner) { addBtn.style.display='none'; changePhotoBtn.style.display='none'; editToggle.style.display='none'; }
ownerBtn.addEventListener('click', () => {
  if (requireOwner()) {
    enableOwnerUI();
    alert('Owner mode active.');
  }
});
document.querySelectorAll('a,button,.proj,.gallery-item').forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
});

// about photo (owner only)
const aboutPhoto = document.getElementById('aboutPhoto');
const changePhotoBtn = document.getElementById('changePhotoBtn');
const photoInput = document.getElementById('photoInput');
const savedPhoto = localStorage.getItem('amirverse_about_photo');
if (savedPhoto) aboutPhoto.src = savedPhoto;
function showPhotoBtn(){ if (isOwner) changePhotoBtn.style.display = 'inline-block'; }
showPhotoBtn();
changePhotoBtn.addEventListener('click', () => { if (!requireOwner()) return; photoInput.click(); });
photoInput.addEventListener('change', e => {
  const file = e.target.files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = ev => { aboutPhoto.src = ev.target.result; localStorage.setItem('amirverse_about_photo', ev.target.result); };
  r.readAsDataURL(file);
  photoInput.value = '';
});
  document.body.style.cursor = 'auto';
  document.querySelector('.cursor').style.display = 'none';
  document.querySelector('.cursor-dot').style.display = 'none';
}
