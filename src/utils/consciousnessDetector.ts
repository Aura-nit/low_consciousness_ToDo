// This is our sophisticated "AI" (Actually Intellectual) Logic

export type AwarenessLevel = 'LOW' | 'HIGH' | 'TECH_LOW';

interface AnalysisResult {
    level: AwarenessLevel;
    denialMessage?: string;
    score: number;
}

const HIGH_CONSCIOUSNESS_KEYWORDS = [
    '起業', 'Startup', 'EXIT', 'IPO', 'KPI', 'OKR', 'PDCA', 'OODA',
    '朝活', '早起き', '5時起き', 'Gym', 'Workout', '筋トレ', 'プロテイン',
    '瞑想', 'マインドフルネス', 'Mindfulness',
    '勉強', 'Study', 'TOEIC', '英会話', '資格', 'Certification',
    '成長', 'Growth', '自己投資', 'Investment', 'NISA', 'iDeCo', 'Crypto',
    'タスク管理', 'Notion', 'Obsidian', 'Second Brain',
    '1on1', 'アジェンダ', 'コンセンサス', 'ボトルネック', 'シナジー',
    'コミット', 'アサイン', 'リスキリング', 'DX', 'AI', 'ブロックチェーン',
    'メタバース', 'Web3', 'DAO', 'NFT', 'SaaS', 'PaaS', 'IaaS',
    'スケール', 'ピボット', 'ローンチ', 'フィードバック', 'ブラッシュアップ',
    '有酸素運動', 'サウナ', '整う', 'デトックス', 'ファスティング'
];

const LOW_CONSCIOUSNESS_KEYWORDS = [
    '寝る', '睡眠', '二度寝', '昼寝', 'ゴロゴロ', 'ダラダラ',
    'ゲーム', 'マンガ', 'アニメ', 'Netflix', 'YouTube',
    'ビール', '酒', '飲み会', 'ラーメン', '焼肉', 'ピザ', 'ポテチ',
    '放置', '後回し', '明日やる', '無理', '疲れた', '帰りたい',
    '有給', 'サボる', '散歩', '猫', '犬', '布団'
];

// Messages that the denial block will carry (Japanese Only)
const DENIAL_MESSAGES = [
    "寝ろ。",
    "無理。",
    "また明日。",
    "意識高すぎ。",
    "休め。",
    "諦めろ。",
    "期待するな。",
    "虚無。",
    "帰れ。",
    "寿司食え。",
    "猫吸え。",
    "布団に入れ。",
    "スマホ見ろ。",
    "呼吸だけしろ。"
];

export function analyzeConsciousness(text: string): AnalysisResult {
    let paramScore = 0;
    let lowScore = 0;

    // High Conscious Check
    HIGH_CONSCIOUSNESS_KEYWORDS.forEach(word => {
        if (text.toLowerCase().includes(word.toLowerCase())) {
            paramScore += 1;
        }
    });

    // Low Conscious Check (Tech trigger)
    LOW_CONSCIOUSNESS_KEYWORDS.forEach(word => {
        if (text.toLowerCase().includes(word.toLowerCase())) {
            lowScore += 1;
        }
    });

    // Length penalty
    if (text.length > 20) paramScore += 0.5;
    if (text.includes('!')) paramScore += 0.5;

    let level: AwarenessLevel = 'LOW';
    let denialMessage: string | undefined;

    if (paramScore >= 1) {
        level = 'HIGH';
        denialMessage = DENIAL_MESSAGES[Math.floor(Math.random() * DENIAL_MESSAGES.length)];
    } else if (lowScore >= 1) {
        level = 'TECH_LOW';
    }

    return {
        level,
        denialMessage,
        score: paramScore
    };
}
