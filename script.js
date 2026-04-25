document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const prioritySelect = document.getElementById('todo-priority');
    const list = document.getElementById('todo-list');

    // ローカルストレージからタスクを取得（なければ空の配列）
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // 初期読み込み時の描画
    renderTasks();

    // 1. タスクの追加処理
    form.addEventListener('submit', (e) => {
        e.preventDefault(); // ページのリロードを防ぐ
        const text = input.value.trim();
        const priority = prioritySelect.value;
        
        if (text !== '') {
            const newTask = {
                id: Date.now().toString(), // 一意のIDを生成
                text: text,
                priority: priority,
                completed: false
            };
            
            tasks.push(newTask);
            saveTasks();
            input.value = ''; // 入力欄をクリア
            
            addTaskToDOM(newTask); // アニメーション付きで追加
        }
    });

    // リスト全体のクリックイベントを監視（イベント移譲）
    list.addEventListener('click', (e) => {
        const li = e.target.closest('.todo-item');
        if (!li) return;
        
        const id = li.dataset.id;

        // 削除ボタンがクリックされた場合
        if (e.target.closest('.delete-btn')) {
            deleteTask(li, id);
        } 
        // テキストやチェックボックス周辺がクリックされた場合（完了の切り替え）
        else if (e.target.closest('.todo-content')) {
            // チェックボックス自体のクリックならデフォルトの動作に任せる
            if(e.target.tagName !== 'INPUT') {
                e.preventDefault();
            }
            toggleTask(li, id);
        }
    });

    // 2. ローカルストレージへの保存
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // 全タスクをDOMに描画
    function renderTasks() {
        list.innerHTML = '';
        tasks.forEach(task => addTaskToDOM(task));
    }

    // 単一のタスクをDOMに追加
    function addTaskToDOM(task) {
        const li = document.createElement('li');
        li.className = `todo-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        // 優先度の表示用ラベル
        const priorityLabels = { high: '高', medium: '中', low: '低' };

        li.innerHTML = `
            <div class="todo-content">
                <input type="checkbox" class="todo-checkbox" ${task.completed ? 'checked' : ''}>
                <span class="todo-text">${escapeHTML(task.text)}</span>
                <span class="priority-tag priority-${task.priority}">${priorityLabels[task.priority]}</span>
            </div>
            <button class="delete-btn" aria-label="削除">削除</button>
        `;
        list.appendChild(li);
    }

    // 3. 完了状態の切り替え（打ち消し線）
    function toggleTask(li, id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveTasks();
            
            // クラスの切り替えとチェックボックスの同期
            li.classList.toggle('completed', task.completed);
            const checkbox = li.querySelector('.todo-checkbox');
            checkbox.checked = task.completed;
        }
    }

    // 4. タスクの削除機能
    function deleteTask(li, id) {
        // フェードアウトアニメーションを開始
        li.classList.add('fade-out');
        
        // アニメーションの完了を待ってからDOMとデータを削除
        li.addEventListener('animationend', () => {
            tasks = tasks.filter(t => t.id !== id);
            saveTasks();
            li.remove();
        });
    }

    // セキュリティ対策（XSS防止）: HTMLタグをエスケープ
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
