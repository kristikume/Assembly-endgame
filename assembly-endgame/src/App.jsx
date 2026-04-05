import reactLogo from "./assets/react.svg";
import { useState } from "react";

import { languages } from "./languages";
import { getFarewellText } from "./utils";
import { getRandomWord } from "./utils";

import clsx from "clsx";
import Confetti from "react-confetti";

function App() {
  // STATE VALUES:
  // state for current word to find
  const [currentWord, setCurrentWord] = useState(getRandomWord);
  // state for the user to click the letter buttons to guess the word
  const [guessedLetters, setGuessedLetters] = useState([]);

  // DERIVED VALUES:
  const numGuessesLeft = languages.length - 1;
  const wrongGuessCount = guessedLetters.filter(
    (letter) => !currentWord.includes(letter),
  ).length;
  // console.log(wrongGuessCount);
  const isGameWon = currentWord
    .split("")
    .every((letter) => guessedLetters.includes(letter));

  const isGameLost = wrongGuessCount >= numGuessesLeft;
  const isGameOver = isGameWon || isGameLost;
  const lastGuessedLetter = guessedLetters[guessedLetters.length - 1];
  const isLastGuessWrong =
    lastGuessedLetter && !currentWord.includes(lastGuessedLetter);

  // STATIC VALUES:
  const alphabet = "abcdefghijklmnopqrstuvwxyz";

  const languageElements = languages.map((lang, index) => {
    const isLanguageLost = index < wrongGuessCount;
    const styles = {
      backgroundColor: lang.backgroundColor,
      color: lang.color,
    };
    const className = clsx("chip", isLanguageLost && "lost");
    return (
      <span
        className={className} // the way with clsx
        // className={`chip ${isLanguageLost ? "lost" : ""}`} ---> the way without clsx
        style={styles}
        key={lang.name}
      >
        {lang.name}
      </span>
    );
  });

  // to render the current word to guess:
  const letterElements = currentWord.split("").map((letter, index) => {
    const isMissed = isGameLost && !guessedLetters.includes(letter);
    return (
      // display the letters only if are guessed right of if game is lost display the unguessed letters
      <span key={index} className={clsx({ missed: isMissed })}>
        {isGameLost || guessedLetters.includes(letter)
          ? letter.toUpperCase()
          : ""}
      </span>
    );
  });

  //render the keyboard:
  const keyboardElements = alphabet.split("").map((letter) => {
    // for clsx purpose:
    const isGuessed = guessedLetters.includes(letter);
    const isCorrect = isGuessed && currentWord.includes(letter);
    const isWrong = isGuessed && !currentWord.includes(letter);
    const className = clsx({
      correct: isCorrect,
      wrong: isWrong,
    });
    // console.log(className);
    return (
      <button
        className={className}
        disabled={isGameOver}
        aria-disabled={guessedLetters.includes(letter)}
        aria-label={`Letter ${letter}`}
        onClick={() => addGuessedLetters(letter)}
        key={letter}
      >
        {letter.toUpperCase()}
      </button>
    );
  });

  function addGuessedLetters(letter) {
    setGuessedLetters((prev) =>
      prev.includes(letter) ? prev : [...prev, letter],
    );
  }
  // console.log(guessedLetters);

  // render game status with classes:
  const gameStatusClass = clsx("game-status", {
    won: isGameWon,
    lost: isGameLost,
    farewell: !isGameOver && isLastGuessWrong,
  });

  // we using a function instead of ternary rendering in the jsx
  function renderGameStatus() {
    if (!isGameOver && isLastGuessWrong) {
      const language = languages[wrongGuessCount - 1].name;
      return <p className="farewell-message">{getFarewellText(language)}</p>;
    }
    if (isGameWon) {
      return (
        <>
          <h2>You win!</h2>
          <p>Well done! 🎉</p>
        </>
      );
    }
    if (isGameLost) {
      return (
        <>
          <h2>Game over!</h2>
          <p>You lose! Better start learning Assembly 😭</p>
        </>
      );
    }
    return null;
  }

  function startNewGame() {
    setCurrentWord(getRandomWord());
    setGuessedLetters([]);
  }

  return (
    <main>
      {isGameWon && <Confetti recycle={false} numberOfPieces={1000} />}
      <header>
        <h1>Assembly: Endgame</h1>
        <p>
          Guess the word within 8 attempts to keep the programming world safe
          from Assembly!
        </p>
      </header>
      <section className={gameStatusClass} role="status" aria-live="polite">
        {renderGameStatus()}
      </section>
      <section className="language-chips">{languageElements}</section>
      <section className="word">{letterElements}</section>
      {/* screen readers only section */}
      <section className="sr-only" aria-live="polite" role="status">
        <p>
          {currentWord.includes(lastGuessedLetter)
            ? `Correct the letter ${lastGuessedLetter} is in the word!`
            : `Sorry the letter ${lastGuessedLetter} is not in the word!`}
          You have {numGuessesLeft} attempts left.
        </p>
        <p>
          {/* this will read each found letter of the current word to the screen readers */}
          Current word:{" "}
          {currentWord
            .split("")
            .map((letter) =>
              guessedLetters.includes(letter) ? letter + "." : "blank",
            )
            .join(" ")}
        </p>
      </section>
      {/* end od SR-Only section */}
      <section className="keyboard">{keyboardElements}</section>
      {isGameOver && (
        <button className="new-game" onClick={startNewGame}>
          New Game
        </button>
      )}
    </main>
  );
}

export default App;
