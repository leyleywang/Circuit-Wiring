// 电路闯关游戏 - 核心逻辑

const CircuitGame = (function() {
    // 游戏状态
    const state = {
        currentLevel: 1,
        maxLevel: 10,
        completedLevels: [],
        grid: [],
        gridRows: 0,
        gridCols: 0,
        components: {},
        selectedComponent: null,
        timer: null,
        timeRemaining: 0,
        isPowered: false,
        powerPosition: null,
        bulbPosition: null,
        timerNodes: [],
        currentFlow: null
    };

    // 关卡配置
    const levels = [
        {
            name: "入门训练",
            description: "使用导线连接电源和灯泡",
            rows: 5,
            cols: 7,
            power: { row: 2, col: 0 },
            bulb: { row: 2, col: 6 },
            fixedComponents: [],
            availableComponents: {
                wire: 6
            },
            hasTimer: false
        },
        {
            name: "电阻入门",
            description: "使用导线和电阻连接电路",
            rows: 5,
            cols: 7,
            power: { row: 2, col: 0 },
            bulb: { row: 2, col: 6 },
            fixedComponents: [],
            availableComponents: {
                wire: 4,
                resistor: 2
            },
            hasTimer: false
        },
        {
            name: "转弯挑战",
            description: "学会使用导线转向",
            rows: 5,
            cols: 7,
            power: { row: 1, col: 0 },
            bulb: { row: 3, col: 6 },
            fixedComponents: [],
            availableComponents: {
                wire: 8
            },
            hasTimer: false
        },
        {
            name: "开关控制",
            description: "使用开关控制电路通断",
            rows: 5,
            cols: 7,
            power: { row: 2, col: 0 },
            bulb: { row: 2, col: 6 },
            fixedComponents: [],
            availableComponents: {
                wire: 4,
                switch: 2
            },
            hasTimer: false
        },
        {
            name: "复杂路径",
            description: "构建更复杂的电路路径",
            rows: 6,
            cols: 8,
            power: { row: 1, col: 0 },
            bulb: { row: 4, col: 7 },
            fixedComponents: [],
            availableComponents: {
                wire: 10,
                resistor: 2
            },
            hasTimer: false
        },
        {
            name: "二极管入门",
            description: "学习使用单向导电的二极管",
            rows: 5,
            cols: 7,
            power: { row: 2, col: 0 },
            bulb: { row: 2, col: 6 },
            fixedComponents: [],
            availableComponents: {
                wire: 4,
                diode: 2
            },
            hasTimer: false
        },
        {
            name: "组合元件",
            description: "组合使用多种元件",
            rows: 6,
            cols: 8,
            power: { row: 0, col: 3 },
            bulb: { row: 5, col: 3 },
            fixedComponents: [],
            availableComponents: {
                wire: 8,
                switch: 2,
                diode: 2
            },
            hasTimer: false
        },
        {
            name: "限时挑战",
            description: "在限时内完成复杂电路连接",
            rows: 6,
            cols: 8,
            power: { row: 0, col: 3 },
            bulb: { row: 5, col: 4 },
            fixedComponents: [],
            availableComponents: {
                wire: 10,
                switch: 1,
                resistor: 1
            },
            hasTimer: true,
            timeLimit: 20
        },
        {
            name: "双重限时",
            description: "连接多个限时节点",
            rows: 6,
            cols: 8,
            power: { row: 2, col: 0 },
            bulb: { row: 3, col: 7 },
            fixedComponents: [
                { type: 'timer-node', row: 2, col: 3, time: 10 },
                { type: 'timer-node', row: 3, col: 5, time: 8 }
            ],
            availableComponents: {
                wire: 8,
                resistor: 1
            },
            hasTimer: true,
            timeLimit: 20
        },
        {
            name: "终极挑战",
            description: "综合运用所有技能",
            rows: 7,
            cols: 9,
            power: { row: 3, col: 0 },
            bulb: { row: 3, col: 8 },
            fixedComponents: [
                { type: 'timer-node', row: 3, col: 4, time: 15 }
            ],
            availableComponents: {
                wire: 12,
                resistor: 2,
                switch: 2,
                diode: 2
            },
            hasTimer: true,
            timeLimit: 30
        }
    ];

    // 元件类型定义
    const componentTypes = {
        'wire': {
            name: '导线',
            conductive: true,
            uniDirectional: false,
            icon: '<div class="wire"></div>'
        },
        'resistor': {
            name: '电阻',
            conductive: true,
            uniDirectional: false,
            icon: '<div class="resistor"></div>'
        },
        'switch': {
            name: '开关',
            conductive: false,
            toggleable: true,
            uniDirectional: false,
            icon: '<div class="switch"><div class="switch-track"></div><div class="switch-lever"></div></div>'
        },
        'diode': {
            name: '二极管',
            conductive: true,
            uniDirectional: true,
            icon: '<div class="diode"><div class="diode-body"></div></div>'
        },
        'timer-node': {
            name: '限时节点',
            conductive: true,
            uniDirectional: false,
            isTimerNode: true,
            icon: null
        }
    };

    // DOM 元素
    const elements = {
        gameGrid: document.getElementById('gameGrid'),
        componentsGrid: document.getElementById('componentsGrid'),
        levelNumber: document.getElementById('levelNumber'),
        levelName: document.getElementById('levelName'),
        prevLevel: document.getElementById('prevLevel'),
        nextLevel: document.getElementById('nextLevel'),
        levelSelect: document.getElementById('levelSelect'),
        resetBtn: document.getElementById('resetBtn'),
        checkBtn: document.getElementById('checkBtn'),
        levelModal: document.getElementById('levelModal'),
        closeModal: document.getElementById('closeModal'),
        levelGrid: document.getElementById('levelGrid'),
        successOverlay: document.getElementById('successOverlay'),
        nextLevelBtn: document.getElementById('nextLevelBtn'),
        selectLevelBtn: document.getElementById('selectLevelBtn'),
        successMessage: document.getElementById('successMessage'),
        powerStatus: document.getElementById('powerStatus'),
        timerDisplay: document.getElementById('timerDisplay'),
        timerText: document.getElementById('timerText'),
        timerDot: document.querySelector('.timer-dot'),
        effectsContainer: document.getElementById('effectsContainer')
    };

    // 初始化游戏
    function init() {
        loadProgress();
        initEventListeners();
        loadLevel(state.currentLevel);
    }

    // 加载进度
    function loadProgress() {
        const saved = localStorage.getItem('circuitGameProgress');
        if (saved) {
            const progress = JSON.parse(saved);
            state.completedLevels = progress.completedLevels || [];
            state.currentLevel = progress.currentLevel || 1;
        }
    }

    // 保存进度
    function saveProgress() {
        const progress = {
            completedLevels: state.completedLevels,
            currentLevel: state.currentLevel
        };
        localStorage.setItem('circuitGameProgress', JSON.stringify(progress));
    }

    // 初始化事件监听
    function initEventListeners() {
        // 关卡导航
        elements.prevLevel.addEventListener('click', () => navigateLevel(-1));
        elements.nextLevel.addEventListener('click', () => navigateLevel(1));
        
        // 关卡选择模态框
        elements.levelSelect.addEventListener('click', openLevelModal);
        elements.closeModal.addEventListener('click', closeLevelModal);
        elements.levelModal.addEventListener('click', (e) => {
            if (e.target === elements.levelModal) {
                closeLevelModal();
            }
        });

        // 游戏控制
        elements.resetBtn.addEventListener('click', resetLevel);
        elements.checkBtn.addEventListener('click', checkCircuit);

        // 成功界面 - 点击背景关闭
        elements.successOverlay.addEventListener('click', (e) => {
            if (e.target === elements.successOverlay) {
                elements.successOverlay.classList.remove('active');
            }
        });

        // 成功界面 - 下一关按钮
        elements.nextLevelBtn.addEventListener('click', () => {
            elements.successOverlay.classList.remove('active');
            if (state.currentLevel < state.maxLevel) {
                navigateLevel(1);
            } else {
                // 完成所有关卡后，"再玩一次"当前关卡
                resetLevel();
            }
        });

        // 成功界面 - 选择关卡按钮
        elements.selectLevelBtn.addEventListener('click', () => {
            elements.successOverlay.classList.remove('active');
            openLevelModal();
        });

        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeLevelModal();
                if (elements.successOverlay.classList.contains('active')) {
                    elements.successOverlay.classList.remove('active');
                }
            }
            if (e.key === 'r' || e.key === 'R') {
                resetLevel();
            }
            if (e.key === 'Enter') {
                checkCircuit();
            }
        });
    }

    // 导航关卡
    function navigateLevel(direction) {
        const newLevel = state.currentLevel + direction;
        if (newLevel >= 1 && newLevel <= state.maxLevel) {
            loadLevel(newLevel);
        }
    }

    // 加载关卡
    function loadLevel(levelNum) {
        if (state.timer) {
            clearInterval(state.timer);
            state.timer = null;
        }

        state.currentLevel = levelNum;
        const level = levels[levelNum - 1];
        
        // 更新 UI
        elements.levelNumber.textContent = levelNum;
        elements.levelName.textContent = level.name;
        updateLevelButtons();

        // 初始化网格
        state.gridRows = level.rows;
        state.gridCols = level.cols;
        state.grid = [];
        state.powerPosition = { ...level.power };
        state.bulbPosition = { ...level.bulb };
        state.timerNodes = [];
        state.isPowered = false;
        state.components = { ...level.availableComponents };

        // 创建网格
        createGrid(level);
        
        // 创建元件工具栏
        createComponentToolbar();

        // 设置限时
        if (level.hasTimer) {
            elements.timerDisplay.style.display = 'flex';
            state.timeRemaining = level.timeLimit;
            updateTimerDisplay();
        } else {
            elements.timerDisplay.style.display = 'none';
        }

        // 重置状态
        resetPowerStatus();
        saveProgress();
    }

    // 更新关卡按钮状态
    function updateLevelButtons() {
        elements.prevLevel.disabled = state.currentLevel <= 1;
        elements.nextLevel.disabled = state.currentLevel >= state.maxLevel || 
            !state.completedLevels.includes(state.currentLevel);
    }

    // 创建网格
    function createGrid(level) {
        elements.gameGrid.innerHTML = '';
        elements.gameGrid.style.gridTemplateColumns = `repeat(${level.cols}, 1fr)`;
        elements.gameGrid.style.gridTemplateRows = `repeat(${level.rows}, 1fr)`;

        for (let row = 0; row < level.rows; row++) {
            state.grid[row] = [];
            for (let col = 0; col < level.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;

                // 检查是否是电源位置
                if (row === level.power.row && col === level.power.col) {
                    cell.classList.add('fixed');
                    cell.innerHTML = `
                        <div class="power-source">
                            <div class="power-icon">
                                <svg viewBox="0 0 45 45">
                                    <rect class="power-body" x="5" y="10" width="35" height="25" rx="3"/>
                                    <line class="power-terminal" x1="22" y1="10" x2="22" y2="3"/>
                                    <line class="power-negative" x1="22" y1="35" x2="22" y2="42"/>
                                </svg>
                            </div>
                        </div>
                    `;
                    state.grid[row][col] = { type: 'power', fixed: true };
                }
                // 检查是否是灯泡位置
                else if (row === level.bulb.row && col === level.bulb.col) {
                    cell.classList.add('fixed');
                    cell.innerHTML = `
                        <div class="light-bulb">
                            <div class="bulb-icon">
                                <svg viewBox="0 0 45 45">
                                    <path class="bulb-glass" d="M18 10 Q22 5 28 5 Q34 5 38 10 Q42 15 42 22 Q42 30 35 35 L21 35 Q14 30 14 22 Q14 15 18 10 Z"/>
                                    <line class="bulb-filament" x1="20" y1="35" x2="20" y2="42"/>
                                    <line class="bulb-filament" x1="28" y1="35" x2="28" y2="42"/>
                                    <line class="bulb-filament" x1="20" y1="20" x2="28" y2="20"/>
                                </svg>
                            </div>
                        </div>
                    `;
                    state.grid[row][col] = { type: 'bulb', fixed: true };
                }
                // 检查是否是固定元件
                else {
                    const fixedComp = level.fixedComponents.find(
                        c => c.row === row && c.col === col
                    );
                    
                    if (fixedComp) {
                        cell.classList.add('fixed');
                        if (fixedComp.type === 'timer-node') {
                            cell.innerHTML = `
                                <div class="timer-node">
                                    <span class="timer-text" data-time="${fixedComp.time}">${fixedComp.time}s</span>
                                </div>
                            `;
                            state.grid[row][col] = { 
                                type: 'timer-node', 
                                fixed: true,
                                time: fixedComp.time 
                            };
                            state.timerNodes.push({ row, col, time: fixedComp.time, remaining: fixedComp.time });
                        }
                    } else {
                        state.grid[row][col] = null;
                        
                        // 添加拖拽事件
                        cell.addEventListener('dragover', handleDragOver);
                        cell.addEventListener('dragleave', handleDragLeave);
                        cell.addEventListener('drop', handleDrop);
                        cell.addEventListener('click', handleCellClick);
                    }
                }

                elements.gameGrid.appendChild(cell);
            }
        }
    }

    // 创建元件工具栏
    function createComponentToolbar() {
        elements.componentsGrid.innerHTML = '';

        for (const [type, count] of Object.entries(state.components)) {
            if (count > 0) {
                const compInfo = componentTypes[type];
                const item = document.createElement('div');
                item.className = 'component-item';
                item.dataset.type = type;
                item.draggable = true;
                item.innerHTML = `
                    <div class="component-icon">
                        ${compInfo.icon || ''}
                    </div>
                    <span class="component-name">${compInfo.name}</span>
                    <span class="component-count" data-count="${count}">${count}</span>
                `;

                // 拖拽事件
                item.addEventListener('dragstart', handleDragStart);
                item.addEventListener('dragend', handleDragEnd);

                // 点击事件
                item.addEventListener('click', () => selectComponent(type));

                elements.componentsGrid.appendChild(item);
            }
        }
    }

    // 选择元件
    function selectComponent(type) {
        // 移除之前的选择
        document.querySelectorAll('.component-item.selected').forEach(el => {
            el.classList.remove('selected');
        });

        const item = document.querySelector(`.component-item[data-type="${type}"]`);
        if (item && !item.classList.contains('disabled')) {
            item.classList.add('selected');
            state.selectedComponent = type;
        }
    }

    // 拖拽开始
    function handleDragStart(e) {
        const type = e.target.closest('.component-item').dataset.type;
        e.dataTransfer.setData('text/plain', type);
        e.target.closest('.component-item').classList.add('dragging');
    }

    // 拖拽结束
    function handleDragEnd(e) {
        e.target.closest('.component-item')?.classList.remove('dragging');
    }

    // 拖拽经过
    function handleDragOver(e) {
        e.preventDefault();
        const cell = e.target.closest('.grid-cell');
        if (cell && !state.grid[cell.dataset.row][cell.dataset.col]) {
            cell.classList.add('drag-over');
        }
    }

    // 拖拽离开
    function handleDragLeave(e) {
        e.target.closest('.grid-cell')?.classList.remove('drag-over');
    }

    // 放置元件
    function handleDrop(e) {
        e.preventDefault();
        const cell = e.target.closest('.grid-cell');
        if (!cell) return;

        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const type = e.dataTransfer.getData('text/plain');

        placeComponent(row, col, type);
        cell.classList.remove('drag-over');
    }

    // 点击格子
    function handleCellClick(e) {
        const cell = e.target.closest('.grid-cell');
        if (!cell) return;

        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const gridData = state.grid[row][col];

        // 如果格子已有元件
        if (gridData && !gridData.fixed) {
            const compInfo = componentTypes[gridData.type];
            
            // 可切换的元件（开关）
            if (compInfo.toggleable) {
                toggleComponent(row, col);
                return;
            }
            
            // 否则移除元件
            removeComponent(row, col);
            return;
        }

        // 如果有选中的元件
        if (state.selectedComponent && !gridData) {
            placeComponent(row, col, state.selectedComponent);
        }
    }

    // 放置元件
    function placeComponent(row, col, type) {
        if (state.components[type] <= 0) return;
        if (state.grid[row][col]) return;

        const compInfo = componentTypes[type];
        const cell = elements.gameGrid.children[row * state.gridCols + col];

        // 创建元件 HTML
        let componentHTML = '';
        if (type === 'switch') {
            componentHTML = `
                <div class="switch">
                    <div class="switch-track"></div>
                    <div class="switch-lever"></div>
                </div>
            `;
        } else if (type === 'diode') {
            componentHTML = `
                <div class="diode">
                    <div class="diode-body"></div>
                </div>
            `;
        } else if (type === 'resistor') {
            componentHTML = '<div class="resistor"></div>';
        } else {
            componentHTML = '<div class="wire"></div>';
        }

        cell.innerHTML = componentHTML;
        cell.classList.add('has-component');

        // 更新状态
        state.grid[row][col] = {
            type: type,
            isOn: type === 'switch' ? false : true
        };

        // 减少可用数量
        state.components[type]--;
        updateComponentCount(type);

        // 重置电路状态
        resetPowerStatus();
    }

    // 移除元件
    function removeComponent(row, col) {
        const gridData = state.grid[row][col];
        if (!gridData || gridData.fixed) return;

        const cell = elements.gameGrid.children[row * state.gridCols + col];
        cell.innerHTML = '';
        cell.classList.remove('has-component');

        // 增加可用数量
        const type = gridData.type;
        state.components[type]++;
        updateComponentCount(type);

        // 更新状态
        state.grid[row][col] = null;

        // 重置电路状态
        resetPowerStatus();
    }

    // 切换元件状态
    function toggleComponent(row, col) {
        const gridData = state.grid[row][col];
        if (!gridData) return;

        const cell = elements.gameGrid.children[row * state.gridCols + col];
        const switchEl = cell.querySelector('.switch');

        if (switchEl) {
            gridData.isOn = !gridData.isOn;
            switchEl.classList.toggle('on', gridData.isOn);
            
            // 重置电路状态
            resetPowerStatus();
        }
    }

    // 更新元件数量显示
    function updateComponentCount(type) {
        const countEl = document.querySelector(`.component-item[data-type="${type}"] .component-count`);
        if (countEl) {
            countEl.textContent = state.components[type];
            countEl.dataset.count = state.components[type];
            
            const item = countEl.closest('.component-item');
            if (state.components[type] <= 0) {
                item.classList.add('disabled');
            } else {
                item.classList.remove('disabled');
            }
        }
    }

    // 检查电路
    function checkCircuit() {
        if (state.isPowered) {
            showShortCircuit();
            return;
        }

        // 检查连通性
        const connected = checkConnectivity();
        
        if (connected) {
            // 如果有计时器，启动它
            const level = levels[state.currentLevel - 1];
            if (level.hasTimer) {
                startTimer();
            }
            
            // 显示成功效果
            showSuccessEffect();
        } else {
            // 检查是否有短路
            const hasShort = checkForShortCircuit();
            if (hasShort) {
                showShortCircuit();
            } else {
                showNotConnected();
            }
        }
    }

    // 检查连通性
    function checkConnectivity() {
        const { row: startRow, col: startCol } = state.powerPosition;
        const { row: endRow, col: endCol } = state.bulbPosition;
        
        const visited = new Set();
        const queue = [{ row: startRow, col: startCol, path: [] }];
        visited.add(`${startRow},${startCol}`);

        const directions = [
            [-1, 0], [1, 0], [0, -1], [0, 1]
        ];

        while (queue.length > 0) {
            const { row, col, path } = queue.shift();
            const currentPath = [...path, { row, col }];

            // 检查是否到达灯泡
            if (row === endRow && col === endCol) {
                state.currentFlow = currentPath;
                return true;
            }

            // 检查四个方向
            for (const [dr, dc] of directions) {
                const newRow = row + dr;
                const newCol = col + dc;
                const key = `${newRow},${newCol}`;

                if (visited.has(key)) continue;
                if (newRow < 0 || newRow >= state.gridRows) continue;
                if (newCol < 0 || newCol >= state.gridCols) continue;

                const cellData = state.grid[newRow][newCol];
                
                // 可以通过的情况
                if (canPass(cellData, row, col, newRow, newCol)) {
                    visited.add(key);
                    queue.push({ row: newRow, col: newCol, path: currentPath });
                }
            }
        }

        return false;
    }

    // 检查是否可以通过
    function canPass(cellData, fromRow, fromCol, toRow, toCol) {
        if (!cellData) return false;

        // 灯泡和电源可以通过
        if (cellData.type === 'bulb' || cellData.type === 'power') return true;

        // 限时节点可以通过
        if (cellData.type === 'timer-node') return true;

        const compInfo = componentTypes[cellData.type];
        
        // 检查元件是否导电
        if (!compInfo.conductive && cellData.type !== 'switch') return false;
        
        // 开关检查
        if (cellData.type === 'switch') {
            return cellData.isOn;
        }

        // 二极管检查（单向导电）
        if (compInfo.uniDirectional) {
            // 简化：假设二极管只允许电流从左到右或从上到下
            const isLeftToRight = toCol > fromCol;
            const isTopToBottom = toRow > fromRow;
            return isLeftToRight || isTopToBottom;
        }

        return true;
    }

    // 检查短路
    function checkForShortCircuit() {
        // 简化检查：检查是否有电源直接连接到地面或形成环路
        // 实际上，在这个简化版本中，我们只检查是否有连通性问题
        return false;
    }

    // 显示成功效果
    function showSuccessEffect() {
        state.isPowered = true;
        
        // 更新电源状态
        updatePowerStatus(true);
        
        // 播放电流流动动画
        playCurrentFlowAnimation();
        
        // 点亮灯泡
        lightBulb(true);
        
        // 显示成功界面（延迟一段时间）
        setTimeout(() => {
            const level = levels[state.currentLevel - 1];
            elements.successMessage.textContent = `恭喜你完成了关卡 ${state.currentLevel}: ${level.name}`;
            
            // 重置按钮样式
            elements.nextLevelBtn.classList.remove('secondary');
            elements.selectLevelBtn.classList.remove('secondary');
            
            if (state.currentLevel >= state.maxLevel) {
                // 完成所有关卡
                elements.successMessage.textContent = `🎉 恭喜你完成了全部 ${state.maxLevel} 个关卡！`;
                elements.nextLevelBtn.textContent = '再玩一次';
                elements.nextLevelBtn.style.display = 'inline-flex';
                elements.nextLevelBtn.classList.add('secondary');
                elements.selectLevelBtn.textContent = '选择关卡';
                elements.selectLevelBtn.style.display = 'inline-flex';
            } else {
                // 还有下一关
                elements.nextLevelBtn.textContent = '进入下一关';
                elements.nextLevelBtn.style.display = 'inline-flex';
                elements.selectLevelBtn.textContent = '选择关卡';
                elements.selectLevelBtn.style.display = 'inline-flex';
                elements.selectLevelBtn.classList.add('secondary');
            }
            
            elements.successOverlay.classList.add('active');
            
            // 标记关卡完成
            if (!state.completedLevels.includes(state.currentLevel)) {
                state.completedLevels.push(state.currentLevel);
                saveProgress();
            }
            
            updateLevelButtons();
        }, 2000);
    }

    // 显示短路效果
    function showShortCircuit() {
        // 添加震动效果
        elements.gameGrid.classList.add('shake');
        setTimeout(() => {
            elements.gameGrid.classList.remove('shake');
        }, 500);
        
        // 生成火花
        createSparks();
        
        // 更新状态
        const dot = elements.powerStatus.querySelector('.status-dot');
        const text = elements.powerStatus.querySelector('.status-text');
        dot.classList.add('error');
        dot.classList.remove('active');
        text.textContent = '短路!';
        
        setTimeout(() => {
            resetPowerStatus();
        }, 1500);
    }

    // 显示未连接
    function showNotConnected() {
        const dot = elements.powerStatus.querySelector('.status-dot');
        const text = elements.powerStatus.querySelector('.status-text');
        dot.classList.add('error');
        dot.classList.remove('active');
        text.textContent = '未连通';
        
        setTimeout(() => {
            resetPowerStatus();
        }, 1500);
    }

    // 播放电流流动动画
    function playCurrentFlowAnimation() {
        if (!state.currentFlow) return;

        state.currentFlow.forEach((pos, index) => {
            setTimeout(() => {
                const cell = elements.gameGrid.children[pos.row * state.gridCols + pos.col];
                cell.classList.add('powered');
                
                // 创建电流粒子
                createCurrentParticle(cell);
                
                // 激活二极管
                const diode = cell.querySelector('.diode');
                if (diode) {
                    diode.classList.add('active');
                }
            }, index * 200);
        });
    }

    // 创建电流粒子
    function createCurrentParticle(cell) {
        const particle = document.createElement('div');
        particle.className = 'current-particle';
        
        const rect = cell.getBoundingClientRect();
        particle.style.left = `${rect.left + rect.width / 2}px`;
        particle.style.top = `${rect.top + rect.height / 2}px`;
        
        elements.effectsContainer.appendChild(particle);
        
        setTimeout(() => {
            particle.remove();
        }, 1500);
    }

    // 创建火花
    function createSparks() {
        const sparkCount = 20;
        
        for (let i = 0; i < sparkCount; i++) {
            setTimeout(() => {
                const spark = document.createElement('div');
                spark.className = 'spark';
                
                // 随机位置（在游戏区域内）
                const rect = elements.gameGrid.getBoundingClientRect();
                const x = rect.left + Math.random() * rect.width;
                const y = rect.top + Math.random() * rect.height;
                
                spark.style.left = `${x}px`;
                spark.style.top = `${y}px`;
                
                // 随机颜色
                const colors = ['#ffff00', '#ff8800', '#ff4400', '#ffffff'];
                const color = colors[Math.floor(Math.random() * colors.length)];
                spark.style.background = color;
                spark.style.boxShadow = `0 0 6px ${color}, 0 0 12px ${color}, 0 0 18px ${color}`;
                
                elements.effectsContainer.appendChild(spark);
                
                setTimeout(() => {
                    spark.remove();
                }, 600);
            }, i * 30);
        }
    }

    // 点亮灯泡
    function lightBulb(lit) {
        const bulbCell = elements.gameGrid.children[
            state.bulbPosition.row * state.gridCols + state.bulbPosition.col
        ];
        const bulb = bulbCell.querySelector('.light-bulb');
        
        if (bulb) {
            bulb.classList.toggle('lit', lit);
        }
    }

    // 更新电源状态
    function updatePowerStatus(powered) {
        const dot = elements.powerStatus.querySelector('.status-dot');
        const text = elements.powerStatus.querySelector('.status-text');
        
        if (powered) {
            dot.classList.add('active');
            dot.classList.remove('error');
            text.textContent = '通电中';
        } else {
            dot.classList.remove('active', 'error');
            text.textContent = '待机';
        }
    }

    // 重置电源状态
    function resetPowerStatus() {
        state.isPowered = false;
        state.currentFlow = null;
        
        // 重置 UI
        updatePowerStatus(false);
        lightBulb(false);
        
        // 移除所有 powered 类
        document.querySelectorAll('.grid-cell.powered').forEach(cell => {
            cell.classList.remove('powered');
        });
        
        // 移除二极管激活状态
        document.querySelectorAll('.diode.active').forEach(diode => {
            diode.classList.remove('active');
        });
    }

    // 启动计时器
    function startTimer() {
        const level = levels[state.currentLevel - 1];
        state.timeRemaining = level.timeLimit;
        updateTimerDisplay();
        
        if (state.timer) {
            clearInterval(state.timer);
        }
        
        state.timer = setInterval(() => {
            state.timeRemaining--;
            updateTimerDisplay();
            
            if (state.timeRemaining <= 0) {
                clearInterval(state.timer);
                state.timer = null;
                showShortCircuit();
            }
        }, 1000);
    }

    // 更新计时器显示
    function updateTimerDisplay() {
        elements.timerText.textContent = `${state.timeRemaining}s`;
        
        if (state.timeRemaining <= 5) {
            elements.timerDot.classList.add('critical');
        } else {
            elements.timerDot.classList.remove('critical');
        }
    }

    // 重置关卡
    function resetLevel() {
        if (state.timer) {
            clearInterval(state.timer);
            state.timer = null;
        }
        
        loadLevel(state.currentLevel);
    }

    // 打开关卡选择模态框
    function openLevelModal() {
        elements.levelGrid.innerHTML = '';
        
        for (let i = 1; i <= state.maxLevel; i++) {
            const level = levels[i - 1];
            const isCompleted = state.completedLevels.includes(i);
            const isLocked = i > 1 && !state.completedLevels.includes(i - 1);
            const isCurrent = i === state.currentLevel;
            
            const option = document.createElement('div');
            option.className = 'level-option';
            if (isCompleted) option.classList.add('completed');
            if (isLocked) option.classList.add('locked');
            if (isCurrent) option.classList.add('current');
            
            option.innerHTML = `
                <span class="level-number">${i}</span>
                <span class="level-status ${isCompleted ? 'completed' : isLocked ? 'locked' : ''}">
                    ${isCompleted ? '已完成' : isLocked ? '已锁定' : '未完成'}
                </span>
            `;
            
            if (!isLocked) {
                option.addEventListener('click', () => {
                    closeLevelModal();
                    loadLevel(i);
                });
            }
            
            elements.levelGrid.appendChild(option);
        }
        
        elements.levelModal.classList.add('active');
    }

    // 关闭关卡选择模态框
    function closeLevelModal() {
        elements.levelModal.classList.remove('active');
    }

    // 公开 API
    return {
        init,
        loadLevel,
        resetLevel,
        checkCircuit
    };
})();

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    CircuitGame.init();
});

// 导出到全局（供调试）
window.CircuitGame = CircuitGame;
