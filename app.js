const { prepare, layout } = window._pretext;

// ── Pretext Masonry ───────────────────────────────────────────────────────────
const GAP          = 16;
const CARD_PAD     = 16;
const TITLE_FONT   = '600 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const PREVIEW_FONT = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const TITLE_LH     = 14 * 1.4;   // ~19.6px
const PREVIEW_LH   = 13 * 1.55;  // ~20.15px
// padding×2 + flex-gap×3 + tags row + date row
const FIXED_OH     = CARD_PAD * 2 + GAP * 3 + 22 + 16;  // 110px

const preparedCache = new Map(); // card.id → { title, preview }

function getPrepared(card) {
  if (!preparedCache.has(card.id)) {
    const preview = card.content.length > 120
      ? card.content.slice(0, 120) + '…'
      : card.content;
    preparedCache.set(card.id, {
      title:   prepare(card.title, TITLE_FONT),
      preview: prepare(preview, PREVIEW_FONT),
    });
  }
  return preparedCache.get(card.id);
}

function computeCardHeight(card, textWidth) {
  const p        = getPrepared(card);
  const titleH   = layout(p.title,   textWidth, TITLE_LH).height;
  const previewH = Math.min(layout(p.preview, textWidth, PREVIEW_LH).height, PREVIEW_LH * 3);
  return Math.ceil(titleH + previewH + FIXED_OH);
}

function masonryLayout() {
  const grid      = document.getElementById('card-grid');
  const cardNodes = Array.from(grid.querySelectorAll('.card'));
  if (cardNodes.length === 0) { grid.style.height = ''; return; }

  const gridWidth = grid.offsetWidth;
  if (gridWidth === 0) return;

  let colCount;
  if (gridWidth >= 1050) colCount = 4;
  else if (gridWidth >= 670) colCount = 3;
  else if (gridWidth >= 430) colCount = 2;
  else colCount = 1;

  const colWidth  = (gridWidth - (colCount - 1) * GAP) / colCount;
  const textWidth = colWidth - CARD_PAD * 2;
  const colHeights = new Array(colCount).fill(0);

  const cards = getFilteredCards();
  cardNodes.forEach((node, i) => {
    const card = cards[i];
    if (!card) return;

    let shortest = 0;
    for (let c = 1; c < colCount; c++) {
      if (colHeights[c] < colHeights[shortest]) shortest = c;
    }

    const x = shortest * (colWidth + GAP);
    const y = colHeights[shortest];
    const h = computeCardHeight(card, textWidth);

    node.style.left   = `${x}px`;
    node.style.top    = `${y}px`;
    node.style.width  = `${colWidth}px`;
    node.style.height = `${h}px`;

    colHeights[shortest] += h + GAP;
  });

  grid.style.height = `${Math.max(...colHeights)}px`;
}

// ── Mock Data ────────────────────────────────────────────────────────────────
const mockData = [
  {
    id: "1",
    title: "React Query vs SWR",
    content: "React Query의 staleTime과 cacheTime 차이를 정리했습니다. staleTime은 데이터가 fresh 상태에서 stale로 전환되기까지의 시간이고, cacheTime은 메모리에 유지되는 시간입니다.",
    tags: ["React", "Frontend"],
    date: "2025-06-11",
  },
  {
    id: "2",
    title: "TypeScript Generic 정리",
    content: "Generic을 사용하면 타입 안전성을 유지하면서 재사용 가능한 컴포넌트를 만들 수 있습니다. extends 키워드로 타입 제약을 설정할 수 있고, keyof를 사용해 객체의 키를 타입으로 활용할 수 있습니다.",
    tags: ["TypeScript"],
    date: "2025-06-10",
  },
  {
    id: "3",
    title: "OS: Process vs Thread",
    content: "프로세스는 독립적인 메모리 공간을 가진 실행 단위이고, 스레드는 같은 프로세스 내에서 메모리를 공유하는 실행 단위입니다. 컨텍스트 스위칭 비용이 프로세스는 높고 스레드는 낮습니다.",
    tags: ["CS", "OS"],
    date: "2025-06-09",
  },
  {
    id: "4",
    title: "DFS vs BFS",
    content: "DFS는 스택을 사용해 깊이 우선 탐색을 수행하고, BFS는 큐를 사용해 너비 우선 탐색을 수행합니다. DFS는 메모리 효율이 좋고 BFS는 최단 경로를 찾을 때 유용합니다.",
    tags: ["Algorithm", "Graph"],
    date: "2025-06-08",
  },
  {
    id: "5",
    title: "Closure in JavaScript",
    content: "클로저는 함수가 정의된 렉시컬 스코프를 기억하는 함수입니다. 외부 함수의 변수에 접근할 수 있으며, 데이터 은닉과 상태 유지에 유용합니다. 모듈 패턴과 팩토리 함수를 만들 때 자주 사용됩니다.",
    tags: ["JavaScript", "Frontend"],
    date: "2025-06-07",
  },
  {
    id: "6",
    title: "REST API Design",
    content: "HTTP 메서드(GET, POST, PUT, DELETE)를 올바르게 사용해야 합니다. GET은 조회, POST는 생성, PUT은 수정, DELETE는 삭제입니다. 상태 코드도 적절하게 반환해야 합니다.",
    tags: ["Backend", "API"],
    date: "2025-06-06",
  },
  {
    id: "7",
    title: "Redux State Management",
    content: "Redux는 예측 가능한 상태 관리를 제공합니다. Action을 dispatch하면 Reducer가 이를 받아 새로운 상태를 반환합니다. 미들웨어를 통해 비동기 작업을 처리할 수 있습니다.",
    tags: ["React", "Frontend", "StateManagement"],
    date: "2025-06-05",
  },
  {
    id: "8",
    title: "CSS Grid Layout",
    content: "CSS Grid는 2차원 레이아웃 시스템입니다. 행과 열을 명시적으로 정의할 수 있으며, 복잡한 레이아웃을 쉽게 구현할 수 있습니다. auto-fit, auto-fill로 반응형 그리드를 만들 수 있습니다.",
    tags: ["CSS", "Frontend"],
    date: "2025-06-04",
  },
  {
    id: "9",
    title: "Binary Search 구현",
    content: "이진 탐색은 정렬된 배열에서 O(log n) 시간에 원소를 찾을 수 있습니다. 중간값을 기준으로 탐색 범위를 줄여나갑니다. 분할 정복 알고리즘의 대표 예제입니다.",
    tags: ["Algorithm"],
    date: "2025-06-03",
  },
  {
    id: "10",
    title: "Promise와 async/await",
    content: "Promise는 비동기 작업의 결과를 나타내는 객체입니다. async/await는 Promise를 더 간결하게 사용할 수 있는 문법입니다. try-catch로 에러 처리를 할 수 있습니다.",
    tags: ["JavaScript", "Async"],
    date: "2025-06-02",
  },
  {
    id: "11",
    title: "Web Performance Optimization",
    content: "번들 크기 최소화, 이미지 최적화, 코드 스플리팅, 레이지 로딩 등의 기법이 있습니다. Lighthouse 도구로 성능을 측정하고 개선할 수 있습니다.",
    tags: ["Frontend", "Performance"],
    date: "2025-06-01",
  },
  {
    id: "12",
    title: "Next.js SSR vs CSR",
    content: "SSR은 서버에서 HTML을 생성해 초기 로딩 속도가 빠릅니다. CSR은 클라이언트에서 렌더링하므로 서버 부하가 적습니다. Next.js는 두 방식을 혼합해서 사용할 수 있습니다.",
    tags: ["React", "NextJS", "Frontend"],
    date: "2025-05-31",
  },
  {
    id: "13",
    title: "SQL JOIN 정리",
    content: "INNER JOIN은 교집합, LEFT JOIN은 왼쪽 테이블의 모든 행, RIGHT JOIN은 오른쪽 테이블의 모든 행을 반환합니다. FULL OUTER JOIN은 양쪽 테이블의 모든 행을 반환합니다.",
    tags: ["Database", "SQL"],
    date: "2025-05-30",
  },
  {
    id: "14",
    title: "Git Workflow",
    content: "feature 브랜치에서 기능을 개발하고, Pull Request로 코드 리뷰를 거친 후 main에 머지합니다. 커밋 메시지는 명확하게 작성해야 하고, rebase로 히스토리를 정리할 수 있습니다.",
    tags: ["Git", "DevOps"],
    date: "2025-05-29",
  },
  {
    id: "15",
    title: "Docker 기본",
    content: "Docker는 컨테이너를 사용해 애플리케이션을 격리하고 배포합니다. Dockerfile로 이미지를 정의하고, docker-compose로 여러 서비스를 관리할 수 있습니다.",
    tags: ["DevOps", "Docker"],
    date: "2025-05-28",
  },
  {
    id: "16",
    title: "Styled Components",
    content: "CSS-in-JS 라이브러리로 컴포넌트별 스타일을 관리할 수 있습니다. 동적 스타일링이 가능하고 props를 사용해 조건부 스타일링을 할 수 있습니다.",
    tags: ["React", "CSS", "Frontend"],
    date: "2025-05-27",
  },
  {
    id: "17",
    title: "Webpack vs Vite",
    content: "Webpack은 복잡한 설정이 필요하지만 유연하고 강력합니다. Vite는 ES6 네이티브 지원으로 빠른 개발 경험을 제공합니다. 프로젝트 규모와 요구사항에 따라 선택하면 됩니다.",
    tags: ["Frontend", "Build"],
    date: "2025-05-26",
  },
  {
    id: "18",
    title: "Recursion 알고리즘",
    content: "재귀는 함수가 자기 자신을 호출하는 기법입니다. 베이스 케이스를 설정해 무한 재귀를 방지해야 하며, 스택 오버플로우에 주의해야 합니다.",
    tags: ["Algorithm", "JavaScript"],
    date: "2025-05-25",
  },
  {
    id: "19",
    title: "GraphQL 소개",
    content: "GraphQL은 REST API 대신 필요한 데이터만 요청할 수 있는 쿼리 언어입니다. 단일 엔드포인트에서 다양한 쿼리를 처리하므로 효율적입니다.",
    tags: ["API", "GraphQL", "Backend"],
    date: "2025-05-24",
  },
  {
    id: "20",
    title: "Map과 Set in JavaScript",
    content: "Map은 키-값 쌍을 저장하는 객체이고, Set은 중복 없는 값들의 모음입니다. 배열보다 빠른 검색과 더 유연한 키 타입을 제공합니다.",
    tags: ["JavaScript", "DataStructure"],
    date: "2025-05-23",
  },
  {
    id: "21",
    title: "HTTP Status Codes",
    content: "2xx: 성공, 3xx: 리다이렉션, 4xx: 클라이언트 에러, 5xx: 서버 에러입니다. 각 상황에 맞는 상태 코드를 반환해야 API 사용자가 올바르게 처리할 수 있습니다.",
    tags: ["Backend", "HTTP"],
    date: "2025-05-22",
  },
  {
    id: "22",
    title: "Event Loop in JavaScript",
    content: "JavaScript는 단일 스레드로 작동하며, 이벤트 루프가 콜 스택과 태스크 큐를 관리합니다. setTimeout, Promise 등의 비동기 작업이 어떻게 처리되는지 이해하는 것이 중요합니다.",
    tags: ["JavaScript"],
    date: "2025-05-21",
  },
  {
    id: "23",
    title: "React Hooks 깊이 있게",
    content: "useEffect의 의존성 배열, useCallback으로 함수 메모이제이션, useMemo로 연산 결과 캐싱 등을 활용하면 성능을 최적화할 수 있습니다.",
    tags: ["React", "Frontend"],
    date: "2025-05-20",
  },
  {
    id: "24",
    title: "Microservices Architecture",
    content: "마이크로서비스는 큰 애플리케이션을 작은 서비스로 분해합니다. 각 서비스는 독립적으로 배포되고 확장될 수 있으며, 팀 간 병렬 개발이 가능합니다.",
    tags: ["Architecture", "Backend"],
    date: "2025-05-19",
  },
];

// ── User entries (localStorage) ───────────────────────────────────────────────
let userEntries = JSON.parse(localStorage.getItem('devlog-entries') || '[]');
let editingId = null;

function saveEntries() {
  localStorage.setItem('devlog-entries', JSON.stringify(userEntries));
}

function getAllData() {
  return [...userEntries, ...mockData];
}

// ── State ────────────────────────────────────────────────────────────────────
const state = {
  search: '',
  tag: null,
  sort: 'latest',
  favorites: new Set(JSON.parse(localStorage.getItem('devlog-favorites') || '[]')),
};

function saveFavorites() {
  localStorage.setItem('devlog-favorites', JSON.stringify([...state.favorites]));
}

// ── Data helpers ─────────────────────────────────────────────────────────────
function getAllTags() {
  const tags = new Set();
  getAllData().forEach(c => c.tags.forEach(t => tags.add(t)));
  return [...tags].sort();
}

function getFilteredCards() {
  const q = state.search.trim().toLowerCase();

  let cards = getAllData().filter(c => {
    const matchSearch = !q ||
      c.title.toLowerCase().includes(q) ||
      c.content.toLowerCase().includes(q);
    const matchTag = !state.tag || c.tags.includes(state.tag);
    return matchSearch && matchTag;
  });

  if (state.sort === 'latest') {
    cards.sort((a, b) => new Date(b.date) - new Date(a.date));
  } else if (state.sort === 'oldest') {
    cards.sort((a, b) => new Date(a.date) - new Date(b.date));
  } else {
    cards.sort((a, b) => a.title.localeCompare(b.title));
  }

  const favs = cards.filter(c => state.favorites.has(c.id));
  const rest = cards.filter(c => !state.favorites.has(c.id));
  return [...favs, ...rest];
}

// ── Render: Stats ─────────────────────────────────────────────────────────────
function renderStats() {
  const tagCounts = {};
  getAllData().forEach(c => c.tags.forEach(t => {
    tagCounts[t] = (tagCounts[t] || 0) + 1;
  }));

  const top5 = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  document.getElementById('stats').innerHTML = `
    <h2>📊 학습 통계</h2>
    <div class="stats-grid">
      <div class="stat-item">
        <span class="stat-num">${getAllData().length}</span>
        <span class="stat-label">총 기록 수</span>
      </div>
      ${top5.map(([tag, count]) => `
        <div class="stat-item">
          <span class="stat-num">${count}</span>
          <span class="stat-label">${tag}</span>
        </div>
      `).join('')}
    </div>
  `;
}

// ── Render: Tag Filter ────────────────────────────────────────────────────────
function renderTagFilter() {
  const tags = getAllTags();
  const el = document.getElementById('tag-filter');

  el.innerHTML = [
    `<button class="tag-btn ${!state.tag ? 'active' : ''}" data-tag="">ALL</button>`,
    ...tags.map(t =>
      `<button class="tag-btn ${state.tag === t ? 'active' : ''}" data-tag="${t}">${t}</button>`
    ),
  ].join('');

  el.querySelectorAll('.tag-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.tag = btn.dataset.tag || null;
      renderTagFilter();
      renderCards();
    });
  });
}

// ── Render: Cards ─────────────────────────────────────────────────────────────
function renderCards() {
  const cards = getFilteredCards();
  const grid = document.getElementById('card-grid');
  const empty = document.getElementById('empty');

  if (cards.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  grid.innerHTML = cards.map(card => {
    const isFav = state.favorites.has(card.id);
    const preview = card.content.length > 120
      ? card.content.slice(0, 120) + '…'
      : card.content;
    const visibleTags = card.tags.slice(0, 3).map(t =>
      `<span class="tag">#${t}</span>`
    ).join('');
    const moreTags = card.tags.length > 3
      ? `<span class="tag-more">+${card.tags.length - 3}</span>`
      : '';

    const isUserAdded = card.isUserAdded === true;

    return `
      <div class="card ${isFav ? 'is-favorite' : ''}" data-id="${card.id}">
        <div class="card-header">
          <h3 class="card-title">${card.title}</h3>
          <div class="card-actions">
            ${isUserAdded ? `
              <button class="edit-btn" data-id="${card.id}" title="수정">✏️</button>
              <button class="del-btn" data-id="${card.id}" title="삭제">🗑</button>` : ''}
            <button class="fav-btn" data-id="${card.id}" title="즐겨찾기">
              ${isFav ? '⭐' : '☆'}
            </button>
          </div>
        </div>
        <p class="card-preview">${preview}</p>
        <div class="card-tags">${visibleTags}${moreTags}</div>
        <p class="card-date">${card.date}</p>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('.card').forEach(el => {
    el.addEventListener('click', e => {
      if (e.target.closest('.fav-btn') || e.target.closest('.edit-btn') || e.target.closest('.del-btn')) return;
      const card = getAllData().find(c => c.id === el.dataset.id);
      if (card) openModal(card);
    });
  });

  grid.querySelectorAll('.fav-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = btn.dataset.id;
      if (state.favorites.has(id)) {
        state.favorites.delete(id);
      } else {
        state.favorites.add(id);
      }
      saveFavorites();
      renderCards();
    });
  });

  grid.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const card = userEntries.find(c => c.id === btn.dataset.id);
      if (card) openEditModal(card);
    });
  });

  grid.querySelectorAll('.del-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (!confirm('이 기록을 삭제할까요?')) return;
      const id = btn.dataset.id;
      userEntries = userEntries.filter(c => c.id !== id);
      state.favorites.delete(id);
      preparedCache.delete(id);
      saveEntries();
      saveFavorites();
      renderStats();
      renderTagFilter();
      renderCards();
    });
  });

  masonryLayout();
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function openModal(card) {
  document.getElementById('modal-title').textContent = card.title;
  document.getElementById('modal-content').textContent = card.content;
  document.getElementById('modal-date').textContent = `작성일: ${card.date}`;
  document.getElementById('modal-tags').innerHTML =
    card.tags.map(t => `<span class="tag">#${t}</span>`).join('');
  document.getElementById('modal-backdrop').classList.remove('hidden');
  document.getElementById('modal-close').focus();
}

function closeModal() {
  document.getElementById('modal-backdrop').classList.add('hidden');
}

// ── Add Form ──────────────────────────────────────────────────────────────────
function openAddModal() {
  editingId = null;
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('form-title').value = '';
  document.getElementById('form-content').value = '';
  document.getElementById('form-tags').value = '';
  document.getElementById('form-date').value = today;
  document.getElementById('add-modal-title').textContent = '✏️ 새 학습 기록';
  document.getElementById('btn-submit').textContent = '저장';
  document.getElementById('add-modal-backdrop').classList.remove('hidden');
  document.getElementById('form-title').focus();
}

function openEditModal(card) {
  editingId = card.id;
  document.getElementById('form-title').value = card.title;
  document.getElementById('form-content').value = card.content;
  document.getElementById('form-tags').value = card.tags.join(', ');
  document.getElementById('form-date').value = card.date;
  document.getElementById('add-modal-title').textContent = '🖊 기록 수정';
  document.getElementById('btn-submit').textContent = '수정';
  document.getElementById('add-modal-backdrop').classList.remove('hidden');
  document.getElementById('form-title').focus();
}

function closeAddModal() {
  document.getElementById('add-modal-backdrop').classList.add('hidden');
}

document.getElementById('add-btn').addEventListener('click', openAddModal);
document.getElementById('add-modal-close').addEventListener('click', closeAddModal);
document.getElementById('add-cancel').addEventListener('click', closeAddModal);

document.getElementById('add-modal-backdrop').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeAddModal();
});

document.getElementById('add-form').addEventListener('submit', e => {
  e.preventDefault();

  const title   = document.getElementById('form-title').value.trim();
  const content = document.getElementById('form-content').value.trim();
  const tagsRaw = document.getElementById('form-tags').value.trim();
  const date    = document.getElementById('form-date').value ||
                  new Date().toISOString().split('T')[0];

  const tags = tagsRaw
    ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean)
    : [];

  if (editingId) {
    const idx = userEntries.findIndex(c => c.id === editingId);
    if (idx !== -1) {
      userEntries[idx] = { ...userEntries[idx], title, content, tags, date };
      preparedCache.delete(editingId);
    }
    editingId = null;
  } else {
    userEntries.unshift({ id: 'user_' + Date.now(), title, content, tags, date, isUserAdded: true });
  }

  saveEntries();
  closeAddModal();
  renderStats();
  renderTagFilter();
  renderCards();
});

// ── Event Listeners ───────────────────────────────────────────────────────────
document.getElementById('search').addEventListener('input', e => {
  state.search = e.target.value;
  renderCards();
});

document.getElementById('sort').addEventListener('change', e => {
  state.sort = e.target.value;
  renderCards();
});

document.getElementById('modal-close').addEventListener('click', closeModal);

document.getElementById('modal-backdrop').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ── Init ──────────────────────────────────────────────────────────────────────
window.addEventListener('resize', masonryLayout);

renderStats();
renderTagFilter();
renderCards();
