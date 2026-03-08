
import React, { useState, useEffect, useRef } from 'react';
import {
  MAZE_LAYOUT,
  TILE_SIZE,
  INITIAL_PLAYER_POS,
  INITIAL_ITEMS,
  INITIAL_ENEMIES,
  INITIAL_DOORS,
  TILE_EMOJI_MAP,
  ITEM_EMOJI_MAP
} from './constants';
import {
  type Position,
  type GameItem,
  type Enemy,
  type Door,
  type Inventory,
  ItemType,
  TileType,
  type GameState,
  type Score,
} from './types';
import InventoryBar from './components/InventoryBar';
import GameMenu from './components/GameMenu';
import Modal from './components/Modal';

// --- Audio Synthesis ---
const audioCtxRef: { current: AudioContext | null } = { current: null };

const playSound = (type: 'pickup' | 'pickupDiamond' | 'openDoor' | 'hitFox' | 'dig' | 'win' | 'lose' | 'useCarrot', volume: number) => {
    if (typeof window === 'undefined') return;
    if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const audioCtx = audioCtxRef.current;
    if (!audioCtx || audioCtx.state === 'suspended') {
        audioCtx?.resume();
    }
    if (!audioCtx) return;
    
    if (volume === 0) return;
    
    // Master gain should be more responsive to the volume slider
    const masterGain = volume; 
    const now = audioCtx.currentTime;

    switch (type) {
        case 'pickup': {
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(900, now);
            oscillator.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
            gainNode.gain.setValueAtTime(0.4 * masterGain, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            oscillator.start(now);
            oscillator.stop(now + 0.2);
            break;
        }
        case 'pickupDiamond': {
            const gainNode = audioCtx.createGain();
            gainNode.connect(audioCtx.destination);
            gainNode.gain.setValueAtTime(0.3 * masterGain, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

            const freqs = [600, 800, 1000, 1200]; // Arpeggio
            freqs.forEach((freq, i) => {
                const osc = audioCtx.createOscillator();
                osc.connect(gainNode);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + i * 0.08);
                osc.start(now + i * 0.08);
                osc.stop(now + i * 0.08 + 0.1);
            });
            break;
        }
        case 'openDoor': {
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(150, now);
            gainNode.gain.setValueAtTime(0.6 * masterGain, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            oscillator.start(now);
            oscillator.stop(now + 0.2);
            break;
        }
        case 'hitFox': {
            const bufferSize = audioCtx.sampleRate * 0.2;
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const output = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                output[i] = Math.random() * 2 - 1;
            }
            const noiseSource = audioCtx.createBufferSource();
            noiseSource.buffer = buffer;
            const gainNode = audioCtx.createGain();
            gainNode.gain.setValueAtTime(0.6 * masterGain, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            noiseSource.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            noiseSource.start(now);
            noiseSource.stop(now + 0.2);
            break;
        }
        case 'dig': {
            const bufferSize = audioCtx.sampleRate * 0.15;
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const output = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                output[i] = Math.random() * 2 - 1;
            }
            const noiseSource = audioCtx.createBufferSource();
            noiseSource.buffer = buffer;
            const bandpass = audioCtx.createBiquadFilter();
            bandpass.type = 'bandpass';
            bandpass.frequency.value = 1000;
            const gainNode = audioCtx.createGain();
            gainNode.gain.setValueAtTime(0.8 * masterGain, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            noiseSource.connect(bandpass);
            bandpass.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            noiseSource.start(now);
            noiseSource.stop(now + 0.15);
            break;
        }
        case 'win': {
            const gainNode = audioCtx.createGain();
            gainNode.connect(audioCtx.destination);
            gainNode.gain.setValueAtTime(0.4 * masterGain, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
            const freqs = [440, 554.37, 659.25, 880]; // A major arpeggio
            freqs.forEach((freq, i) => {
                const osc = audioCtx.createOscillator();
                osc.connect(gainNode);
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + i * 0.15);
                osc.start(now + i * 0.15);
                osc.stop(now + i * 0.15 + 0.2);
            });
            break;
        }
        case 'lose': {
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(200, now);
            oscillator.frequency.exponentialRampToValueAtTime(50, now + 1.0);
            gainNode.gain.setValueAtTime(0.5 * masterGain, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
            oscillator.start(now);
            oscillator.stop(now + 1.0);
            break;
        }
        case 'useCarrot': {
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(400, now);
            oscillator.frequency.exponentialRampToValueAtTime(200, now + 0.15);
            gainNode.gain.setValueAtTime(0.4 * masterGain, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            oscillator.start(now);
            oscillator.stop(now + 0.2);
            break;
        }
    }
};

// Valid silent WAV file encoded in Base64 to prevent loading errors.
const BACKGROUND_MUSIC_SRC = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

interface VisualEffect {
  id: number;
  type: 'hammer-smash' | 'poof';
  x: number;
  y: number;
}

// Helper to create a transparent drag image
const createEmojiDragImage = (emoji: string) => {
  const canvas = document.createElement('canvas');
  // Increase size for better visibility and to avoid "framed" feeling
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
      // Clear canvas to ensure transparency
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Larger font for a clearer ghost image
      ctx.font = '96px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // Center the emoji perfectly
      ctx.fillText(emoji, 64, 64);
  }
  const img = new Image();
  img.src = canvas.toDataURL();
  return img;
};

// --- Memoized Tile Component ---
interface TileProps {
  x: number;
  y: number;
  tile: TileType;
  originalTile: TileType;
  item?: GameItem;
  door?: Door;
  enemy?: Enemy;
  isAdjacent: boolean;
  isDragTarget: boolean;
  draggedItem: ItemType | null;
  highlightedDoors: string[];
  onClick: (x: number, y: number) => void;
  onRightClick: (e: React.MouseEvent, x: number, y: number) => void;
  onDrop: (e: React.DragEvent, x: number, y: number) => void;
  onDragEnter: (e: React.DragEvent, x: number, y: number) => void;
}

const Tile = React.memo(({
  x, y, tile, originalTile, item, door, enemy, isAdjacent, isDragTarget, draggedItem, highlightedDoors,
  onClick, onRightClick, onDrop, onDragEnter
}: TileProps) => {
  let content: React.ReactNode = ' ';
  let tileClass = '';
  let dropHighlightClass = '';
  let previewContent: React.ReactNode = null;

  // Visual feedback for valid drop targets
  if (draggedItem && isAdjacent && isDragTarget) {
      if (draggedItem === ItemType.Hammer && enemy) {
          dropHighlightClass = 'ring-4 ring-red-500 relative z-0 shadow-[0_0_20px_rgba(239,68,68,0.8)] scale-[0.85]'; 
          previewContent = <div className="absolute text-5xl animate-strike-preview -top-6 z-30 pointer-events-none drop-shadow-lg">🔨</div>;
      } else if (draggedItem === ItemType.Shovel) {
         if (tile === TileType.DirtMound || originalTile === TileType.Wall) {
              dropHighlightClass = 'ring-4 ring-green-500 relative z-0 shadow-[0_0_20px_rgba(34,197,94,0.8)] scale-[0.85]';
              previewContent = <div className="absolute text-5xl animate-strike-preview -top-6 z-30 pointer-events-none drop-shadow-lg">⛏️</div>;
         }
      }
  }

  if (tile === TileType.Wall && originalTile === TileType.Wall) {
      tileClass = 'bg-green-900/50';
      const decorHash = (x * 7 + y * 13) % 2;
      content = decorHash === 0 ? '🌳' : '🌲';
  } else {
      tileClass = 'bg-stone-600 hover:bg-stone-500 cursor-pointer';
      if (door) {
          content = '🚪';
          const isHighlighted = highlightedDoors.includes(door.id);
          const highlightClass = isHighlighted ? 'animate-door-flash z-10' : '';
          tileClass = door.isOpen 
            ? `bg-purple-700 hover:bg-purple-600 cursor-pointer ${highlightClass}`
            : `bg-yellow-900/70 ${highlightClass}`;
      } else if (tile === TileType.DirtMound) {
          content = TILE_EMOJI_MAP[TileType.DirtMound];
      } else if (tile === TileType.Goal) {
          content = TILE_EMOJI_MAP[TileType.Goal];
      }
  }

  if (item) {
      content = (
          <span className="animate-bounce-slight inline-block">
            {ITEM_EMOJI_MAP[item.type]}
          </span>
      );
  }

  return (
    <div
      onClick={() => onClick(x, y)}
      onContextMenu={(e) => onRightClick(e, x, y)}
      onDrop={(e) => onDrop(e, x, y)}
      onDragOver={(e) => e.preventDefault()}
      onDragEnter={(e) => onDragEnter(e, x, y)}
      className={`maze-tile flex items-center justify-center text-3xl transition-colors ${tileClass} ${dropHighlightClass}`}
      style={{ width: TILE_SIZE, height: TILE_SIZE }}
    >
      {content}
      {previewContent}
    </div>
  );
});

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [playerPos, setPlayerPos] = useState<Position>(INITIAL_PLAYER_POS);
  // Store previous position for calculating transition direction/distance if needed
  const [prevPlayerPos, setPrevPlayerPos] = useState<Position>(INITIAL_PLAYER_POS);
  
  const [inventory, setInventory] = useState<Inventory>({
    [ItemType.Key]: 0,
    [ItemType.Hammer]: 0,
    [ItemType.Shovel]: 0,
    [ItemType.Diamond]: 0,
    [ItemType.Carrot]: 5,
  });
  const [items, setItems] = useState<GameItem[]>(JSON.parse(JSON.stringify(INITIAL_ITEMS)));
  const [enemies, setEnemies] = useState<Enemy[]>(JSON.parse(JSON.stringify(INITIAL_ENEMIES)));
  const [doors, setDoors] = useState<Door[]>(JSON.parse(JSON.stringify(INITIAL_DOORS)));
  const [maze, setMaze] = useState<TileType[][]>(JSON.parse(JSON.stringify(MAZE_LAYOUT)));
  const [time, setTime] = useState(0);
  const [volume, setVolume] = useState(0.3); // Increased from 0.2 (50% increase)
  const [playerName, setPlayerName] = useState('Người chơi');
  const [tempPlayerName, setTempPlayerName] = useState('');
  const [isNameInputVisible, setNameInputVisible] = useState(false);
  const [leaderboard, setLeaderboard] = useState<Score[]>([]);
  const [isLeaderboardVisible, setLeaderboardVisible] = useState(false);
  const [isTutorialVisible, setTutorialVisible] = useState(false);
  const [isSaveMessageVisible, setSaveMessageVisible] = useState(false);
  const [activeEffects, setActiveEffects] = useState<VisualEffect[]>([]);
  const [highlightedDoors, setHighlightedDoors] = useState<string[]>([]);
  const hasSavedResult = useRef(false);

  const [draggedItem, setDraggedItem] = useState<ItemType | null>(null);
  const [dragTarget, setDragTarget] = useState<Position | null>(null); // Track where we are hovering

  const backgroundMusicRef = useRef<HTMLAudioElement | null>(null);

  // Pre-calculate maps for O(1) lookup during render - Moved to top level to follow Rules of Hooks
  const itemMap = React.useMemo(() => {
      const map = new Map<string, GameItem>();
      items.forEach(i => map.set(`${i.x},${i.y}`, i));
      return map;
  }, [items]);
  
  const enemyMap = React.useMemo(() => {
      const map = new Map<string, Enemy>();
      enemies.forEach(e => map.set(`${e.x},${e.y}`, e));
      return map;
  }, [enemies]);
  
  const doorMap = React.useMemo(() => {
      const map = new Map<string, Door>();
      doors.forEach(d => map.set(`${d.x},${d.y}`, d));
      return map;
  }, [doors]);

  // Load leaderboard from localStorage on initial mount
  useEffect(() => {
    try {
      const savedScores = localStorage.getItem('thotrang-leaderboard');
      if (savedScores) {
        setLeaderboard(JSON.parse(savedScores));
      }
    } catch (error) {
      console.error("Could not load leaderboard from localStorage", error);
    }
  }, []);

  // Timer using requestAnimationFrame for better performance and precision
  useEffect(() => {
    if (gameState !== 'playing') return;

    let animationFrameId: number;
    let lastTimestamp = performance.now();
    let accumulatedTime = 0;

    const update = (now: number) => {
      const deltaTime = now - lastTimestamp;
      lastTimestamp = now;
      
      accumulatedTime += deltaTime;
      
      if (accumulatedTime >= 1000) {
        const secondsToAdd = Math.floor(accumulatedTime / 1000);
        setTime(prev => prev + secondsToAdd);
        accumulatedTime %= 1000;
      }
      
      animationFrameId = requestAnimationFrame(update);
    };

    animationFrameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationFrameId);
  }, [gameState]);

  // Background Music Controller
  useEffect(() => {
    const music = backgroundMusicRef.current;
    if (!music) return;

    music.volume = volume;

    if (gameState === 'playing' && music.paused) {
        music.play().catch(e => console.error("Audio playback failed on resume:", e));
    } else if (gameState !== 'playing' && !music.paused) {
        music.pause();
    }
  }, [gameState, volume]);

  // Game End Handler (Win/Lose sounds and score saving)
  useEffect(() => {
    if ((gameState === 'won' || gameState === 'lost') && !hasSavedResult.current) {
      hasSavedResult.current = true;
      
      if (backgroundMusicRef.current) {
        backgroundMusicRef.current.pause();
      }

      const scoreValue = gameState === 'won' 
        ? Math.max(0, 10000 - time * 10) + (inventory[ItemType.Diamond] * 100) + (inventory[ItemType.Carrot] * 10)
        : 0;

      const newScore: Score = {
        playerName: playerName,
        score: Math.round(scoreValue),
        time: time,
        date: new Date().toISOString(),
      };

      if (gameState === 'won') {
        playSound('win', volume);
      } else {
        playSound('lose', volume);
      }

      setLeaderboard(prev => {
        const updated = [newScore, ...prev].slice(0, 50);
        try {
          localStorage.setItem('thotrang-leaderboard', JSON.stringify(updated));
        } catch (error) {
          console.error("Could not save leaderboard to localStorage", error);
        }
        return updated;
      });
    }
  }, [gameState, volume, inventory, time, playerName]);


  const handleStartOrResetGame = () => {
    if (gameState === 'menu') {
      setNameInputVisible(true);
      return;
    }
    startGame();
  };

  const startGame = () => {
    if (typeof window !== 'undefined') {
        if (!backgroundMusicRef.current) {
            const audio = new Audio(BACKGROUND_MUSIC_SRC);
            audio.loop = true;
            backgroundMusicRef.current = audio;
        }
        if (!audioCtxRef.current) {
             audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }

        const music = backgroundMusicRef.current;
        if (music) {
            music.currentTime = 0;
            music.volume = volume;
            music.play().catch(e => console.error("Music play failed on start/reset:", e));
        }
        if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
            audioCtxRef.current.resume();
        }
    }

    setPlayerPos(INITIAL_PLAYER_POS);
    setPrevPlayerPos(INITIAL_PLAYER_POS);
    setInventory({
        [ItemType.Key]: 0,
        [ItemType.Hammer]: 0,
        [ItemType.Shovel]: 0,
        [ItemType.Diamond]: 0,
        [ItemType.Carrot]: 5,
    });
    setItems(JSON.parse(JSON.stringify(INITIAL_ITEMS)));
    setEnemies(JSON.parse(JSON.stringify(INITIAL_ENEMIES)));
    setDoors(JSON.parse(JSON.stringify(INITIAL_DOORS)));
    setMaze(JSON.parse(JSON.stringify(MAZE_LAYOUT)));
    setTime(0);
    setGameState('playing');
    setHighlightedDoors([]);
    setDragTarget(null);
    setDraggedItem(null);
    setNameInputVisible(false);
    hasSavedResult.current = false;
    
    // Disable auto-tutorial since it's shown on start screen
    setTutorialVisible(false);
  };

  const confirmPlayerName = () => {
    if (tempPlayerName.trim()) {
      setPlayerName(tempPlayerName.trim());
    } else {
      setPlayerName('Người chơi');
    }
    startGame();
  };
  
  const exitToMenu = () => {
    setGameState('menu');
  };

  // Optimized collision detection
  const isPathClear = (start: Position, end: Position): boolean => {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    
    // Only allow orthogonal movement
    if (dx !== 0 && dy !== 0) return false;
    
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    const stepX = dx === 0 ? 0 : dx / steps;
    const stepY = dy === 0 ? 0 : dy / steps;

    for (let i = 1; i <= steps; i++) {
      const currX = start.x + stepX * i;
      const currY = start.y + stepY * i;
      
      const tile = maze[currY][currX];
      const door = doors.find(d => d.x === currX && d.y === currY);
      const enemy = enemies.find(e => e.x === currX && e.y === currY);

      // Wall or closed door blocks movement
      if (tile === TileType.Wall || (door && !door.isOpen)) return false;
      
      // Enemies block movement unless it's the final destination (where player dies)
      if (enemy && i < steps) return false;
    }
    
    return true;
  };

  const triggerDoorHighlight = (doorId: string) => {
    setHighlightedDoors(prev => [...prev, doorId]);
    setTimeout(() => {
        setHighlightedDoors(prev => prev.filter(id => id !== doorId));
    }, 2500);
  };

  const handleTileClick = React.useCallback((x: number, y: number) => {
    if (gameState !== 'playing' || (playerPos.x === x && playerPos.y === y)) return;

    const destinationDoor = doors.find(d => d.x === x && d.y === y);

    if (destinationDoor && destinationDoor.isOpen) {
      // Highlight the door the player is entering
      triggerDoorHighlight(destinationDoor.id);

      // Teleportation logic
      const otherDoors = doors.filter(d => d.id !== destinationDoor.id);
      if (otherDoors.length > 0) {
        const randomDoor = otherDoors[Math.floor(Math.random() * otherDoors.length)];
        setPrevPlayerPos({ x: randomDoor.x, y: randomDoor.y });
        setPlayerPos({ x: randomDoor.x, y: randomDoor.y });
        
        // Highlight destination door (where the Rabbit appears)
        triggerDoorHighlight(randomDoor.id);
      } else {
        setPrevPlayerPos({ x, y });
        setPlayerPos({ x, y });
      }
      return;
    }

    if (!isPathClear(playerPos, { x, y })) return;

    setPrevPlayerPos(playerPos);
    setPlayerPos({ x, y });

    if (enemies.some(enemy => enemy.x === x && enemy.y === y)) {
      setGameState('lost');
      return;
    }

    if (maze[y][x] === TileType.Goal) {
      setGameState('won');
    }
  }, [gameState, playerPos, doors, enemies, maze]);
  
  const handleTileRightClick = React.useCallback((e: React.MouseEvent, x: number, y: number) => {
    e.preventDefault();
    if (gameState !== 'playing') return;
    
    const isAdjacent = Math.abs(playerPos.x - x) + Math.abs(playerPos.y - y) === 1;
    if (!isAdjacent) return;

    const itemIndex = items.findIndex(item => item.x === x && item.y === y);
    if (itemIndex > -1) {
      const newItems = [...items];
      const [pickedItem] = newItems.splice(itemIndex, 1);
      setItems(newItems);
      setInventory(inv => ({ ...inv, [pickedItem.type]: inv[pickedItem.type] + 1 }));
      if (pickedItem.type === ItemType.Diamond) {
        playSound('pickupDiamond', volume);
      } else {
        playSound('pickup', volume);
      }
      return;
    }
    
    const door = doors.find(d => d.x === x && d.y === y);
    if (door && !door.isOpen && inventory[ItemType.Key] > 0) {
      setInventory(inv => ({ ...inv, [ItemType.Key]: inv[ItemType.Key] - 1 }));
      setDoors(currentDoors => currentDoors.map(d => 
          (d.id === door.id) ? { ...d, isOpen: true } : d
      ));
      playSound('openDoor', volume);
      
      // Highlight the opened door
      triggerDoorHighlight(door.id);
    }
  }, [gameState, playerPos, items, doors, inventory, volume]);

  const handleItemDragStart = (e: React.DragEvent, itemType: ItemType) => {
    setDraggedItem(itemType);
    
    // Create a large, clear ghost image centered on the cursor
    let emoji = ITEM_EMOJI_MAP[itemType];
    if (itemType === ItemType.Hammer) emoji = '🔨';
    if (itemType === ItemType.Shovel) emoji = '⛏️';
    
    const img = createEmojiDragImage(emoji);
    // 64, 64 centers the 128x128 image on the cursor
    e.dataTransfer.setDragImage(img, 64, 64);

    e.dataTransfer.effectAllowed = 'move';
  };

  const handleItemDragEnd = () => {
    setDraggedItem(null);
    setDragTarget(null);
  };

  const handleItemDoubleClick = (itemType: ItemType) => {
    if (gameState !== 'playing') return;

    if (itemType === ItemType.Carrot && inventory[ItemType.Carrot] > 0) {
      setInventory(inv => ({ ...inv, [ItemType.Carrot]: inv[ItemType.Carrot] - 1 }));
      setTime(t => Math.max(0, t - 20));
      playSound('useCarrot', volume);
    }
  };

  const addEffect = (type: 'hammer-smash' | 'poof', x: number, y: number) => {
      const id = Date.now();
      setActiveEffects(prev => [...prev, { id, type, x, y }]);
      
      // Auto cleanup effects
      setTimeout(() => {
          setActiveEffects(prev => prev.filter(e => e.id !== id));
      }, 1000);
  };

  const handleTileDrop = React.useCallback((e: React.DragEvent, x: number, y: number) => {
    e.preventDefault();
    
    // Always clear target states on drop
    setDragTarget(null);

    if (!draggedItem || gameState !== 'playing') {
        setDraggedItem(null);
        return;
    }

    const isAdjacent = Math.abs(playerPos.x - x) + Math.abs(playerPos.y - y) === 1;
    if (!isAdjacent) {
        setDraggedItem(null);
        return; 
    }

    const tile = maze[y][x];
    const originalTile = MAZE_LAYOUT[y][x];

    if (draggedItem === ItemType.Shovel && inventory[ItemType.Shovel] > 0) {
        if (tile === TileType.DirtMound) {
            const newMaze = maze.map(row => [...row]);
            newMaze[y][x] = TileType.Path;
            setMaze(newMaze);
            setInventory(inv => ({ ...inv, [ItemType.Shovel]: inv[ItemType.Shovel] - 1 }));
            playSound('dig', volume);
            if (Math.random() < 0.5) {
                setTimeout(() => {
                    setInventory(inv => ({ ...inv, [ItemType.Carrot]: inv[ItemType.Carrot] + 1 }));
                    playSound('pickup', volume);
                }, 200);
            }
        }
        else if (originalTile === TileType.Wall) {
            const newMaze = maze.map(row => [...row]);
            newMaze[y][x] = TileType.Path;
            setMaze(newMaze);
            setInventory(inv => ({ ...inv, [ItemType.Shovel]: inv[ItemType.Shovel] - 1 }));
            playSound('dig', volume);
        }
    }
    
    const enemyIndex = enemies.findIndex(enemy => enemy.x === x && enemy.y === y);
    if (draggedItem === ItemType.Hammer && enemyIndex > -1) {
        if (inventory[ItemType.Hammer] > 0) {
            // Deduct inventory immediately
            setInventory(inv => ({ ...inv, [ItemType.Hammer]: inv[ItemType.Hammer] - 1 }));
            
            // 1. Play Smash Animation
            addEffect('hammer-smash', x, y);

            // 2. Delayed Logic (wait for smash to land)
            setTimeout(() => {
                // Remove enemy
                const newEnemies = [...enemies];
                // Check index again to be safe
                const currentIdx = newEnemies.findIndex(e => e.x === x && e.y === y);
                if (currentIdx > -1) {
                    newEnemies.splice(currentIdx, 1);
                    setEnemies(newEnemies);
                    
                    // Sound effect
                    playSound('hitFox', volume);
                    
                    // Visual "Poof" effect
                    addEffect('poof', x, y);

                    // Drop item chance
                    if (Math.random() < 0.7) {
                        const droppedItemType = Math.random() < 0.5 ? ItemType.Carrot : ItemType.Diamond;
                        setItems(currentItems => [...currentItems, {
                            id: `drop-${Date.now()}`,
                            type: droppedItemType,
                            x,
                            y
                        }]);
                    }
                }
            }, 450); // Matches the 'down' stroke of the hammer animation
        }
    }
    
    setDraggedItem(null);
  }, [draggedItem, gameState, playerPos, maze, inventory, enemies, volume]);
  
  const handleDragEnter = React.useCallback((e: React.DragEvent, x: number, y: number) => {
      e.preventDefault();
      if (!draggedItem) return;

      // Only set target if it's adjacent to player
      const isAdjacent = Math.abs(playerPos.x - x) + Math.abs(playerPos.y - y) === 1;
      if (isAdjacent) {
          // Only update if the target actually changed to avoid unnecessary re-renders
          setDragTarget(prev => {
              if (prev?.x === x && prev?.y === y) return prev;
              return { x, y };
          });
      } else {
          setDragTarget(prev => prev === null ? null : null);
      }
  }, [draggedItem, playerPos]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow dropping
  }
  
  const handleDragLeave = (e: React.DragEvent) => {
      e.preventDefault();
      // Optional: Clear target if leaving specific area, but usually DragEnter handles the switch better
  }

  // Calculate transition duration based on distance to make speed consistent
  // Snappier transition duration for smoother feel
  const getTransitionDuration = () => {
    const dist = Math.abs(playerPos.x - prevPlayerPos.x) + Math.abs(playerPos.y - prevPlayerPos.y);
    if (dist === 0) return '0s';
    // Faster movement: 0.1s per tile, capped at 0.4s
    return `${Math.min(0.4, Math.max(0.15, dist * 0.08))}s`;
  };

  const renderBoard = () => {
    return maze.map((row, y) => (
      <div key={y} className="flex">
        {row.map((tile, x) => {
          const coordKey = `${x},${y}`;
          const item = itemMap.get(coordKey);
          const door = doorMap.get(coordKey);
          const enemy = enemyMap.get(coordKey);
          const isAdjacent = Math.abs(playerPos.x - x) + Math.abs(playerPos.y - y) === 1;
          const isDragTarget = dragTarget?.x === x && dragTarget?.y === y;
          
          return (
            <Tile
              key={coordKey}
              x={x}
              y={y}
              tile={tile}
              originalTile={MAZE_LAYOUT[y][x]}
              item={item}
              door={door}
              enemy={enemy}
              isAdjacent={isAdjacent}
              isDragTarget={isDragTarget}
              draggedItem={draggedItem}
              highlightedDoors={highlightedDoors}
              onClick={handleTileClick}
              onRightClick={handleTileRightClick}
              onDrop={handleTileDrop}
              onDragEnter={handleDragEnter}
            />
          );
        })}
      </div>
    ));
  };

  const renderEntities = () => {
      const transitionDuration = getTransitionDuration();
      
      return (
          <>
            {/* Enemies */}
            {enemies.map((enemy) => (
                <div
                    key={enemy.id}
                    className="absolute flex items-center justify-center text-3xl pointer-events-none drop-shadow-md z-10"
                    style={{
                        width: TILE_SIZE,
                        height: TILE_SIZE,
                        left: enemy.x * TILE_SIZE,
                        top: enemy.y * TILE_SIZE,
                        transition: 'left 0.3s ease-in-out, top 0.3s ease-in-out',
                    }}
                >
                    🦊
                </div>
            ))}
            
            {/* Player */}
            <div
                className="absolute flex items-center justify-center text-3xl pointer-events-none drop-shadow-xl z-20"
                style={{
                    width: TILE_SIZE,
                    height: TILE_SIZE,
                    left: playerPos.x * TILE_SIZE,
                    top: playerPos.y * TILE_SIZE,
                    transition: `left ${transitionDuration} ease-out, top ${transitionDuration} ease-out`
                }}
            >
                🐰
            </div>

            {/* Visual Effects Layer */}
            {activeEffects.map(effect => (
                <div
                    key={effect.id}
                    className="absolute flex items-center justify-center pointer-events-none z-30"
                    style={{
                        width: TILE_SIZE,
                        height: TILE_SIZE,
                        left: effect.x * TILE_SIZE,
                        top: effect.y * TILE_SIZE,
                    }}
                >
                    {effect.type === 'hammer-smash' && (
                        <div className="text-5xl animate-hammer-smash filter drop-shadow-lg">🔨</div>
                    )}
                    {effect.type === 'poof' && (
                         <div className="text-4xl animate-poof opacity-0">💨</div>
                    )}
                </div>
            ))}
          </>
      );
  }

  const renderGame = () => {
    return (
      <>
        <InventoryBar 
          inventory={inventory} 
          time={time} 
          onItemDragStart={handleItemDragStart}
          onItemDragEnd={handleItemDragEnd}
          onItemDoubleClick={handleItemDoubleClick}
        />
        
        <div className="relative mt-24 mb-28 border-4 border-yellow-600 shadow-2xl overflow-auto rounded-lg bg-stone-800">
          <div className="relative w-max">
              {renderBoard()}
              {renderEntities()}
          </div>
        </div>

        <GameMenu 
          gameState={gameState}
          onPauseResume={() => setGameState(gameState === 'playing' ? 'paused' : 'playing')}
          onReset={handleStartOrResetGame}
          onExit={exitToMenu}
          onShowLeaderboard={() => setLeaderboardVisible(true)}
          onShowTutorial={() => setTutorialVisible(true)}
          volume={volume}
          onVolumeChange={setVolume}
        />

        <Modal isOpen={isLeaderboardVisible} title="Bảng Xếp Hạng (Top 10)" onClose={() => setLeaderboardVisible(false)}>
          {leaderboard.length === 0 ? (
            <p className="text-gray-400">Chưa có điểm số nào.</p>
          ) : (
            <ul className="space-y-2">
              {[...leaderboard]
                .sort((a, b) => b.score - a.score)
                .slice(0, 10)
                .map((entry, idx) => (
                <li key={idx} className="flex justify-between border-b border-gray-700 pb-1">
                  <div className="flex flex-col">
                    <span className="font-bold text-yellow-400">#{idx + 1} - {entry.playerName}</span>
                    <span className="text-xs text-gray-400">{new Date(entry.date).toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="block font-bold">{entry.score} điểm</span>
                    <span className="text-xs text-gray-400">{entry.time}s</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Modal>

        <Modal isOpen={isTutorialVisible} title="Hướng Dẫn Chơi" onClose={() => setTutorialVisible(false)}>
           <div className="space-y-3 text-gray-200">
               <p><strong>🐰 Mục tiêu:</strong> Giúp Thỏ Trắng tìm đường đến lá cờ đích (🏁).</p>
               <div className="grid grid-cols-1 gap-2 text-sm">
                   <div className="flex items-center"><span className="text-2xl w-10">🏃</span> Click vào ô trống cạnh bên để di chuyển.</div>
                   <div className="flex items-center"><span className="text-2xl w-10">🔑</span> Dùng chìa khóa (chuột phải) để mở cửa (🚪).</div>
                   <div className="flex items-center"><span className="text-2xl w-10">🚪</span> Đi vào cửa mở để dịch chuyển tức thời!</div>
                   <div className="flex items-center"><span className="text-2xl w-10">🦊</span> Tránh xa Cáo! Chạm vào là thua.</div>
                   <div className="flex items-center"><span className="text-2xl w-10">🔨</span> Kéo thả Búa vào Cáo để tiêu diệt.</div>
                   <div className="flex items-center"><span className="text-2xl w-10">⛏️</span> Kéo thả Xẻng vào đất (🕳️) hoặc tường (🌲) để đào đường.</div>
                   <div className="flex items-center"><span className="text-2xl w-10">🥕</span> Click đúp vào Cà rốt để giảm 20s thời gian.</div>
                   <div className="flex items-center"><span className="text-2xl w-10">💎</span> Nhặt Kim cương để cộng điểm.</div>
               </div>
               <p className="mt-4 text-center text-yellow-300 italic">Chúc bạn may mắn!</p>
           </div>
        </Modal>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-stone-900 flex flex-col items-center justify-center p-4 select-none">
      {gameState === 'menu' ? (
        <div className="flex flex-col lg:flex-row items-center justify-center gap-12 w-full max-w-7xl animate-fade-in p-6">
          
          {/* Main Title Section */}
          <div className="flex flex-col items-center space-y-8 flex-1 order-2 lg:order-1">
             <div className="text-center space-y-2">
                <h1 className="text-6xl lg:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 via-yellow-500 to-orange-600 drop-shadow-2xl tracking-tight leading-tight stroke-black">
                  Thỏ Trắng
                </h1>
                <h2 className="text-3xl lg:text-5xl font-bold text-green-500 drop-shadow-lg font-serif">
                   & Mê Cung Rừng Xanh
                </h2>
                <div className="pt-2">
                    <span className="px-4 py-1 bg-stone-800/50 rounded-full text-stone-400 text-sm font-mono border border-stone-700">
                        Created by <span className="text-yellow-400 font-bold">Ryan</span>
                    </span>
                </div>
             </div>

            <div className="relative group">
                 <div className="absolute -inset-4 bg-yellow-500/20 rounded-full blur-xl group-hover:bg-yellow-500/40 transition-all duration-500"></div>
                 <div className="text-9xl animate-bounce relative z-10 transform transition-transform group-hover:scale-110 duration-300 cursor-pointer">🐰</div>
            </div>
            
            <button 
              onClick={handleStartOrResetGame}
              className="group relative px-12 py-6 bg-gradient-to-b from-green-500 to-green-700 hover:from-green-400 hover:to-green-600 text-white rounded-2xl text-3xl font-bold transition-all transform hover:scale-105 shadow-[0_10px_20px_rgba(0,0,0,0.5)] border-b-8 border-green-900 active:border-b-0 active:translate-y-2 active:shadow-none"
            >
              <span className="drop-shadow-md">BẮT ĐẦU</span>
              <div className="absolute top-0 left-0 w-full h-full rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
            
            {leaderboard.length > 0 && (
               <div className="bg-stone-800/60 backdrop-blur-md p-4 rounded-xl border border-stone-600/50 w-64 shadow-inner text-center">
                   <h3 className="text-yellow-500/80 font-bold text-xs uppercase tracking-widest mb-1">🏆 Champion</h3>
                   <div className="text-white font-mono font-bold text-xl">
                       {[...leaderboard].sort((a, b) => b.score - a.score)[0].score} <span className="text-sm text-gray-400 font-normal">pts</span>
                   </div>
               </div>
            )}
          </div>

          {/* Tutorial Side Board */}
          <div className="w-full max-w-md lg:w-96 bg-[#2a2a2a] p-6 rounded-xl border-4 border-[#3d3d3d] shadow-2xl flex-shrink-0 order-1 lg:order-2 transform lg:rotate-2 hover:rotate-0 transition-transform duration-500">
             <div className="border-2 border-dashed border-stone-600 p-4 rounded-lg h-full bg-[#252525]">
                 <h3 className="text-2xl font-bold text-center text-yellow-100 mb-6 border-b-2 border-stone-700 pb-3 uppercase tracking-wider">
                     Hướng Dẫn
                 </h3>
                 <div className="space-y-3 text-gray-300 text-sm lg:text-base">
                     <div className="flex items-center gap-3 p-2 hover:bg-white/5 rounded transition-colors"><span className="text-2xl w-8 text-center shrink-0">🏃</span> <span>Click ô trống để đi</span></div>
                     <div className="flex items-center gap-3 p-2 hover:bg-white/5 rounded transition-colors"><span className="text-2xl w-8 text-center shrink-0">🔑</span> <span>Chuột phải mở Cửa</span></div>
                     <div className="flex items-center gap-3 p-2 hover:bg-white/5 rounded transition-colors"><span className="text-2xl w-8 text-center shrink-0">🚪</span> <span>Vào cửa để dịch chuyển</span></div>
                     <div className="flex items-center gap-3 p-2 hover:bg-white/5 rounded transition-colors"><span className="text-2xl w-8 text-center shrink-0">🔨</span> <span>Kéo Búa diệt Cáo 🦊</span></div>
                     <div className="flex items-center gap-3 p-2 hover:bg-white/5 rounded transition-colors"><span className="text-2xl w-8 text-center shrink-0">⛏️</span> <span>Kéo Xẻng đào đất</span></div>
                     <div className="flex items-center gap-3 p-2 hover:bg-white/5 rounded transition-colors"><span className="text-2xl w-8 text-center shrink-0">🥕</span> <span>Double click Cà rốt (-20s)</span></div>
                     <div className="flex items-center gap-3 p-2 hover:bg-white/5 rounded transition-colors"><span className="text-2xl w-8 text-center shrink-0">💎</span> <span>Ăn Kim cương (+Điểm)</span></div>
                     <div className="flex items-center gap-3 p-2 hover:bg-white/5 rounded transition-colors"><span className="text-2xl w-8 text-center shrink-0">🏁</span> <span>Về đích để thắng!</span></div>
                 </div>
             </div>
          </div>

        </div>
      ) : (
        renderGame()
      )}

      {/* Name Input Modal */}
      <Modal isOpen={isNameInputVisible} title="Nhập Tên Của Bạn" onClose={() => setNameInputVisible(false)}>
        <div className="space-y-4">
          <input
            type="text"
            value={tempPlayerName}
            onChange={(e) => setTempPlayerName(e.target.value)}
            placeholder="Tên của bạn..."
            className="w-full px-4 py-2 bg-stone-700 border border-stone-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && confirmPlayerName()}
          />
          <button
            onClick={confirmPlayerName}
            className="w-full py-2 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg transition-colors"
          >
            BẮT ĐẦU CHƠI
          </button>
        </div>
      </Modal>

      {/* Game Over Screens */}
      {gameState === 'won' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 animate-fade-in p-4 overflow-y-auto">
          <div className="text-center bg-stone-800 p-6 lg:p-10 rounded-2xl border-4 border-yellow-500 shadow-2xl max-w-lg w-full">
            <h2 className="text-4xl lg:text-5xl text-yellow-400 font-bold mb-4">Chiến Thắng! 🎉</h2>
            <p className="text-lg text-white mb-6">Chúc mừng <span className="text-yellow-300 font-bold">{playerName}</span>!</p>
            <div className="text-xl mb-8 space-y-2 bg-stone-900/50 p-4 rounded-xl">
                <p>Thời gian: <span className="text-green-400">{time}s</span></p>
                <p>Điểm số: <span className="text-yellow-300">{Math.max(0, 10000 - time * 10) + (inventory[ItemType.Diamond] * 100) + (inventory[ItemType.Carrot] * 10)}</span></p>
                <p className="text-xs text-gray-400">{new Date().toLocaleString()}</p>
            </div>

            <div className="mb-8 text-left">
              <h3 className="text-yellow-500 font-bold text-sm uppercase tracking-widest mb-3 border-b border-stone-700 pb-1">5 Lượt chơi gần nhất</h3>
              <ul className="space-y-2">
                {[...leaderboard]
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, 5)
                  .map((entry, idx) => (
                  <li key={idx} className="flex justify-between text-sm border-b border-stone-700/50 pb-1">
                    <span className={idx === 0 ? "text-yellow-400 font-bold" : "text-gray-300"}>{entry.playerName}</span>
                    <span className="text-gray-400">{entry.score} pts ({entry.time}s)</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-4 justify-center">
                <button onClick={handleStartOrResetGame} className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg text-white font-bold transition-transform hover:scale-105">Chơi lại</button>
                <button onClick={exitToMenu} className="px-6 py-3 bg-gray-600 hover:bg-gray-500 rounded-lg text-white font-bold transition-transform hover:scale-105">Menu chính</button>
            </div>
          </div>
        </div>
      )}

      {gameState === 'lost' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 animate-fade-in p-4 overflow-y-auto">
          <div className="text-center bg-stone-800 p-6 lg:p-10 rounded-2xl border-4 border-red-600 shadow-2xl max-w-lg w-full">
            <h2 className="text-4xl lg:text-5xl text-red-500 font-bold mb-4">Thất Bại! 😭</h2>
            <p className="text-lg text-white mb-6">Thỏ Trắng đã bị bắt...</p>
            
            <div className="text-xl mb-8 space-y-2 bg-stone-900/50 p-4 rounded-xl">
                <p className="text-gray-400">Người chơi: <span className="text-white">{playerName}</span></p>
                <p className="text-xs text-gray-400">{new Date().toLocaleString()}</p>
            </div>

            <div className="mb-8 text-left">
              <h3 className="text-red-500 font-bold text-sm uppercase tracking-widest mb-3 border-b border-stone-700 pb-1">5 Lượt chơi gần nhất</h3>
              <ul className="space-y-2">
                {[...leaderboard]
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, 5)
                  .map((entry, idx) => (
                  <li key={idx} className="flex justify-between text-sm border-b border-stone-700/50 pb-1">
                    <span className={idx === 0 ? "text-red-400 font-bold" : "text-gray-300"}>{entry.playerName}</span>
                    <span className="text-gray-400">{entry.score} pts ({entry.time}s)</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-4 justify-center">
                <button onClick={handleStartOrResetGame} className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg text-white font-bold transition-transform hover:scale-105">Thử lại</button>
                <button onClick={exitToMenu} className="px-6 py-3 bg-gray-600 hover:bg-gray-500 rounded-lg text-white font-bold transition-transform hover:scale-105">Menu chính</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
