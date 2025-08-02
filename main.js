// アプリケーションの状態管理
const state = {
    leaderboard: [],
    isInitialized: false
};

// DOM要素の取得
const carContainer = document.getElementById('carContainer');
const distanceForm = document.getElementById('distanceForm');
const leaderboardList = document.getElementById('leaderboard');
const distanceInput = document.getElementById('distance');
const usernameInput = document.getElementById('username');

// 初期化関数
async function init() {
    // 3D車の初期化
    init3DCar();
    
    // リーダーボードの読み込み
    loadLeaderboard();
    
    // フォームのイベントリスナー
    distanceForm.addEventListener('submit', handleFormSubmit);
    
    state.isInitialized = true;
    console.log('アプリケーションが初期化されました');
}

// 3D車の初期化
function init3DCar() {
    // シーン、カメラ、レンダラーの設定
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, carContainer.offsetWidth / carContainer.offsetHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    renderer.setSize(carContainer.offsetWidth, carContainer.offsetHeight);
    renderer.setClearColor(0x000000, 0);
    carContainer.innerHTML = '';
    carContainer.appendChild(renderer.domElement);
    
    // ライトの追加
    const ambientLight = new THREE.AmbientLight(0x404040);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);
    
    // グリッドの追加
    const gridHelper = new THREE.GridHelper(10, 10, 0x00ffff, 0x00ffff);
    gridHelper.position.y = -1;
    scene.add(gridHelper);
    
    // 車のボディ（シンプルなボックスで代用）
    const carBody = new THREE.Mesh(
        new THREE.BoxGeometry(2, 0.5, 4),
        new THREE.MeshPhongMaterial({ 
            color: 0x00a8ff,
            shininess: 100,
            metalness: 0.7,
            roughness: 0.3
        })
    );
    
    // 車の屋根
    const carTop = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.5, 2.5),
        new THREE.MeshPhongMaterial({ 
            color: 0x0088ff,
            shininess: 100,
            metalness: 0.8,
            roughness: 0.2
        })
    );
    carTop.position.y = 0.5;
    carTop.position.z = -0.2;
    
    // 車のグループ
    const car = new THREE.Group();
    car.add(carBody);
    car.add(carTop);
    
    // 車の位置調整
    car.rotation.y = Math.PI / 4;
    scene.add(car);
    
    // カメラの位置調整
    camera.position.z = 5;
    camera.position.y = 2;
    camera.lookAt(0, 0, 0);
    
    // アニメーションループ
    function animate() {
        requestAnimationFrame(animate);
        
        // 車を回転させる
        car.rotation.y += 0.005;
        
        // グリッドを回転させて動きを出す
        gridHelper.rotation.x = Math.PI / 2;
        gridHelper.rotation.z += 0.002;
        
        renderer.render(scene, camera);
    }
    
    // ウィンドウリサイズ時の処理
    window.addEventListener('resize', () => {
        camera.aspect = carContainer.offsetWidth / carContainer.offsetHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(carContainer.offsetWidth, carContainer.offsetHeight);
    });
    
    animate();
}

// フォーム送信時の処理
function handleFormSubmit(e) {
    e.preventDefault();
    
    const username = usernameInput.value.trim();
    const distance = parseFloat(distanceInput.value);
    
    if (!username || isNaN(distance) || distance <= 0) {
        alert('有効なユーザー名と走行距離を入力してください');
        return;
    }
    
    // 新しい記録を追加
    addNewRecord(username, distance);
    
    // フォームをリセット
    distanceForm.reset();
}

// 新しい記録を追加
function addNewRecord(username, distance) {
    const newRecord = {
        id: Date.now(),
        username,
        distance: parseFloat(distance.toFixed(1)),
        date: new Date().toISOString()
    };
    
    // リーダーボードに追加
    state.leaderboard.push(newRecord);
    
    // 距離でソート
    state.leaderboard.sort((a, b) => b.distance - a.distance);
    
    // 上位100件のみ保持
    state.leaderboard = state.leaderboard.slice(0, 100);
    
    // ローカルストレージに保存
    saveLeaderboard();
    
    // リーダーボードを更新
    updateLeaderboard();
    
    // アニメーションでフィードバックを表示
    showFeedback('記録を追加しました！');
}

// フィードバックを表示
function showFeedback(message) {
    const feedback = document.createElement('div');
    feedback.className = 'feedback';
    feedback.textContent = message;
    
    // スタイルを追加
    feedback.style.position = 'fixed';
    feedback.style.bottom = '20px';
    feedback.style.left = '50%';
    feedback.style.transform = 'translateX(-50%)';
    feedback.style.backgroundColor = 'rgba(0, 200, 150, 0.9)';
    feedback.style.color: 'white',
    feedback.style.padding = '10px 20px',
    feedback.style.borderRadius = '5px',
    feedback.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.2)',
    feedback.style.zIndex = '1000',
    feedback.style.transition = 'all 0.3s ease';
    
    document.body.appendChild(feedback);
    
    // アニメーション
    setTimeout(() => {
        feedback.style.bottom = '50px';
        feedback.style.opacity = '1';
    }, 100);
    
    // 3秒後に削除
    setTimeout(() => {
        feedback.style.opacity = '0';
        feedback.style.bottom = '20px';
        setTimeout(() => {
            document.body.removeChild(feedback);
        }, 300);
    }, 3000);
}

// リーダーボードを更新
function updateLeaderboard() {
    if (!state.leaderboard.length) {
        leaderboardList.innerHTML = '<div class="no-records">記録がありません</div>';
        return;
    }
    
    // リーダーボードをクリア
    leaderboardList.innerHTML = '';
    
    // 上位10件を表示
    const topRecords = state.leaderboard.slice(0, 10);
    
    topRecords.forEach((record, index) => {
        const item = document.createElement('div');
        item.className = `leaderboard-item rank-${index + 1}`;
        
        const rank = document.createElement('span');
        rank.className = 'rank';
        rank.textContent = `#${index + 1}`;
        
        const name = document.createElement('span');
        name.className = 'username';
        name.textContent = record.username;
        
        const distance = document.createElement('span');
        distance.className = 'distance';
        distance.textContent = `${record.distance} km`;
        
        item.appendChild(rank);
        item.appendChild(name);
        item.appendChild(distance);
        
        leaderboardList.appendChild(item);
    });
}

// リーダーボードをローカルストレージから読み込み
function loadLeaderboard() {
    const savedLeaderboard = localStorage.getItem('carDistanceLeaderboard');
    
    if (savedLeaderboard) {
        try {
            state.leaderboard = JSON.parse(savedLeaderboard);
            // 日付でソート（新しい順）
            state.leaderboard.sort((a, b) => new Date(b.date) - new Date(a.date));
            // 距離でソート（長い順）
            state.leaderboard.sort((a, b) => b.distance - a.distance);
        } catch (error) {
            console.error('リーダーボードの読み込みに失敗しました:', error);
            state.leaderboard = [];
        }
    } else {
        state.leaderboard = [];
    }
    
    // リーダーボードを更新
    updateLeaderboard();
}

// リーダーボードをローカルストレージに保存
function saveLeaderboard() {
    try {
        localStorage.setItem('carDistanceLeaderboard', JSON.stringify(state.leaderboard));
    } catch (error) {
        console.error('リーダーボードの保存に失敗しました:', error);
    }
}

// アプリケーションを初期化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
