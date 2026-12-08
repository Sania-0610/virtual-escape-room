
import { useState, useEffect } from "react";
import "./room.css";

const roomObjects = [
  {
    id: 1,
    name: "Lamp",
    top: "55%",
    left: "16%",
    description: "An old lamp. Something may be hidden nearby."
  },
  {
    id: 2,
    name: "Bed",
    top: "72%",
    left: "48%",
    description: "An old bed. Maybe you should look underneath it."
  },
  {
    id: 3,
    name: "Door",
    top: "55%",
    left: "68%",
    description: "The exit door is locked. You need to find a key."
  },
  {
    id: 4,
    name: "Painting",
    top: "36%",
    left: "85%",
    description: "An unusual painting. It might contain a clue."
  },
  {
    id: 5,
    name: "Drawer",
    top: "72%",
    left: "85%",
    description: "An old drawer. It looks like something is inside."
  }
];

function Room() {
    // Sound Effects
  const lampSound = new Audio("/sounds/freesound_community-desk-lamp-switch-101351.mp3");
  const drawerSound = new Audio("/sounds/mixkit-opening-tool-drawer-hard-834.wav");
  const keySound = new Audio("/sounds/freesound_community-key-get-39925.mp3");
  const victorySound = new Audio("/sounds/victory.mp3");

  // State variables
  const [selectedObject, setSelectedObject] = useState(null);
  const [clueFound, setClueFound] = useState(false);
  const [drawerUnlocked, setDrawerUnlocked] = useState(false);
  const [answer, setAnswer] = useState("");
  const [hasKey, setHasKey] = useState(false);
  const [escaped, setEscaped] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3 * 60);
  const [finalTime, setFinalTime] = useState(null);

  // Restart game function
  const restartGame = () => {
    setSelectedObject(null);
    setClueFound(false);
    setDrawerUnlocked(false);
    setAnswer("");
    setHasKey(false);
    setEscaped(false);
    setTimeLeft(3 * 60);
    setFinalTime(null);
  };

  // Countdown timer
  useEffect(() => {

    if (timeLeft <= 0 || escaped) {
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => prevTime - 1);
    }, 1000);

    return () => clearInterval(timer);

  }, [timeLeft, escaped]);

  return (
    <div className="room-container">

      <h1>Virtual Escape Room</h1>

      <p>Find the hidden clues and escape!</p>

      {/* Countdown Timer */}
      <h2 className={timeLeft <= 10 && timeLeft > 0 ? "timer warning" : "timer"}>
        {timeLeft <= 10 && timeLeft > 0
          ? "Hurry up! Time is running out! "
          : "Time Left: "}

        {Math.floor(timeLeft / 60)}:
        {String(timeLeft % 60).padStart(2, "0")}
      </h2>

      {/* Inventory Panel */}
      <div className="inventory">
        <h3>Inventory</h3>

        {hasKey ? (
          <p>🔑 Key collected</p>
        ) : (
          <p>No items collected yet</p>
        )}
      </div>

      {/* Restart Button */}
      <button onClick={restartGame}>
        Restart Game 🔄
      </button>

      {/* Room Background */}
      <div className="room-background">

        {/* Room Objects */}
        {roomObjects.map((object) => (
          <button
            key={object.id}
            className="room-object"
            style={{
              top: object.top,
              left: object.left
            }}
            disabled={escaped || timeLeft <= 0}
            onClick={() => {
              setSelectedObject(object);
              setAnswer("");

              if (object.name === "Lamp") {
                setClueFound(true);
                lampSound.currentTime = 0;
                lampSound.play();
              }
              if (object.name === "Drawer") {
                drawerSound.currentTime = 0;
                drawerSound.play();
              }
            }}
          >
            {object.name}
          </button>
        ))}

        {/* Object Popup */}
        {selectedObject && (
          <div className="object-popup">

            <h2>{selectedObject.name}</h2>

            <p>{selectedObject.description}</p>

            {/* Lamp Logic */}
            {selectedObject.name === "Lamp" && (
              <div>
                <h3>Clue Found! 🎉</h3>
              <p style={{ color: "red", fontSize: "28px", fontWeight: "bold" }}>
                The secret number is 4
              </p>
              </div>
            )}

            {/* Drawer Logic */}
            {selectedObject.name === "Drawer" && (
              <div>

                {drawerUnlocked ? (
                  <>
                    <h3>Congratulations! You found a key! 🔑</h3>

                    {!hasKey && (
                      <button
                        onClick={() => {
                          setHasKey(true);
                          keySound.currentTime = 0;
                          keySound.play();
                        }}
                      >
                        Collect Key
                      </button>
                    )}
                  </>
                ) : clueFound ? (
                  <>
                    <p>Enter the secret number to unlock the drawer:</p>

                    <input
                      type="number"
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      placeholder="Enter number"
                    />

                    <button
                      onClick={() => {
                        if (answer === "4") {
                          setDrawerUnlocked(true);
                          drawerSound.currentTime = 0;
                          drawerSound.play();
                        } else {
                          alert("Wrong number! Find the correct clue.");
                        }
                      }}
                    >
                      Unlock Drawer
                    </button>
                  </>
                ) : (
                  <p>You must find the clue from the Lamp first!</p>
                )}

              </div>
            )}

            {/* Door Logic */}
            {selectedObject.name === "Door" && (
              <div>

                {hasKey ? (
                  <>
                    <p>You have the key. Unlock the exit!</p>

                    <button
                      onClick={() => {
                        setFinalTime(180 - timeLeft);
                        setEscaped(true);
                        setSelectedObject(null);
                        victorySound.currentTime = 0;
                        victorySound.play().catch((error) => {
                          console.error("Victory sound error:", error);
                        });
                      }}
                    >
                      Unlock Door
                    </button>
                  </>
                ) : (
                  <p>The door is locked. Find the key first!</p>
                )}

              </div>
            )}

            <button onClick={() => setSelectedObject(null)}>
              Close
            </button>

          </div>
        )}

      </div>

      {/* Game Over Message */}
      {timeLeft <= 0 && !escaped && (
        <h2>Time's Up! Game Over! ⏰</h2>
      )}

      {/* Victory Screen */}
      {escaped && (
        <div className="victory-screen">

          <h2>Congratulations! You escaped the room! 🎉</h2>

          <h3>Your Completion Time:</h3>

          <p>
            {Math.floor(finalTime / 60)}:
            {String(finalTime % 60).padStart(2, "0")}
          </p>

          <button onClick={restartGame}>
            Play Again
          </button>

        </div>
      )}

    </div>
  );
}

export default Room;
