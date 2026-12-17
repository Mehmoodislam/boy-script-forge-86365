// Central registry for all games. To add a new game later:
// 1. Drop the game's HTML in `public/games/<slug>/index.html`
// 2. Add an entry to the category's `games` array below.

export interface GameEntry {
    slug: string;
    title: string;
    description: string;
    /** Path to the game's standalone HTML file (served from /public) */
    path: string;
    /** Optional imported thumbnail image */
    thumb?: string;
    controls: string;
}

export interface GameCategory {
    id: string;
    name: string;
    description: string;
    games: GameEntry[];
}

import puffFlapThumb from "@/assets/games/puff-flap-thumb.png";
import ticTacToeThumb from "@/assets/games/tic-tac-toe-thumb.png";
import catchGiftsThumb from "@/assets/games/catch-gifts-thumb.svg";
import openGiftThumb from "@/assets/games/open-gift-thumb.svg";
import christmasQuizThumb from "@/assets/games/christmas-quiz-thumb.svg";
import christmasMemoryThumb from "@/assets/games/christmas-memory-thumb.svg";

export const gameCategories: GameCategory[] = [
    {
        id: "christmas",
        name: "Christmas Games",
        description: "Festive holiday mini-games for mobile & desktop",
        games: [
            {
                slug: "catch-the-christmas-gifts",
                title: "Catch the Christmas Gifts",
                description: "Slide Santa's sleigh with your mouse, finger, or arrow keys to catch falling holiday gifts and golden stars while dodging coal before the 60s timer ends.",
                path: "/games/catch-the-christmas-gifts/index.html",
                thumb: catchGiftsThumb,
                controls: "Touch / Mouse / Arrow Keys",
            },
            {
                slug: "open-your-christmas-gift",
                title: "Open Your Christmas Gift",
                description: "Tap the animated Christmas gift box to unwrap festive confetti and reveal a random heartwarming or funny holiday wish you can copy and share.",
                path: "/games/open-your-christmas-gift/index.html",
                thumb: openGiftThumb,
                controls: "Tap / Click",
            },
            {
                slug: "christmas-quiz",
                title: "Christmas Trivia Quiz",
                description: "Test your holiday knowledge across 10 fun multiple-choice Christmas trivia questions, discover festive fun facts, and share your final score.",
                path: "/games/christmas-quiz/index.html",
                thumb: christmasQuizThumb,
                controls: "Tap / Click",
            },
            {
                slug: "christmas-memory-game",
                title: "Christmas Memory Match",
                description: "Flip festive holiday cards and match all Christmas pairs in the fewest moves across 4x3, 4x4, and 5x4 board sizes.",
                path: "/games/christmas-memory-game/index.html",
                thumb: christmasMemoryThumb,
                controls: "Tap / Click",
            },
        ],
    },
    {
        id: "arcade",
        name: "Arcade",
        description: "Fast, fun classics you can play in one tap",
        games: [
            {
                slug: "puff-flap",
                title: "Puff Flap",
                description: "Guide the little bird through endless pipes. Tap, click or press Space to flap — collect stars for bonus points and chase your best score.",
                path: "/games/puff-flap/index.html",
                thumb: puffFlapThumb,
                controls: "Tap / Click / Space",
            },
        ],
    },
    {
        id: "board",
        name: "Board & Strategy",
        description: "Classic games of skill — outsmart your opponent",
        games: [
            {
                slug: "tic-tac-toe",
                title: "Timber Tic Tac Toe",
                description: "Wooden tic-tac-toe with a twist — play against a friend on one device or challenge the CPU across three difficulty levels. Get three in a row to win.",
                path: "/games/tic-tac-toe/index.html",
                thumb: ticTacToeThumb,
                controls: "Tap / Click",
            },
        ],
    },
];

export const getAllGames = (): GameEntry[] => gameCategories.flatMap((c) => c.games);

export const getGameBySlug = (slug: string): GameEntry | undefined =>
    getAllGames().find((g) => g.slug === slug);

export const getCategoriesWithGames = (): GameCategory[] =>
    gameCategories.filter((c) => c.games.length > 0);
