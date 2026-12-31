import React from "react";
import {BsStopwatch} from "react-icons/bs";
import styled from "styled-components";

const TimerWrapper = styled.div`
  width: min(600px, 90%);
  margin-left: auto;
  margin-right: auto;
  background-color: #222;
  color: #eeee;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(0.35rem, 1.2vw, 1rem);
  box-shadow: 5px 4px 6px rgba(0, 0, 0, 0.4);
  padding: 1rem clamp(0.5rem, 1.5vw, 1.25rem);

  .stop-watch {
    font-size: clamp(2.5rem, 6vw, 6rem);
    flex-shrink: 0;
  }

  label {
    margin-bottom: 0.5rem;
  }

  input {
    width: clamp(56px, 8vw, 100px);
    color: #282C34;
    outline: none;
    border: none;
    font-size: clamp(2rem, 4.5vw, 4.5rem);
    font-weight: 600;
    text-align: center;
    padding: 0 clamp(0.2rem, 0.5vw, 0.5rem);
    border-radius: 5px;
  }

  input:hover {
    background-color: #928f8f ;
  }

  @media (max-width: 768px) {
    padding: 0.75rem 1rem;
    gap: clamp(0.4rem, 2.5vw, 1rem);

    .stop-watch {
      font-size: clamp(2.5rem, 11vw, 5.5rem);
    }

    input {
      width: clamp(56px, 16vw, 100px);
      font-size: clamp(2rem, 8.5vw, 4.25rem);
      padding: 0 clamp(0.2rem, 1vw, 0.5rem);
    }
  }
`;

function Timer({milliSeconds, seconds, minutes, changeSeconds, changeMinutes}) {

    const excludedSymbols = ['a', 'A', 'b', 'B', 'c', 'C', 'd', 'D', 'e', 'E', 'f', 'F', 'g', 'G', 'h', 'H', 'i', 'I', 'j', 'J', 'k', 'K', 'l', 'L', 'm', 'M', 'n', 'N', 'o', 'O', 'p', 'P', 'q', 'Q', 'r', 'R', 's', 'S', 't', 'T', 'u', 'U', 'v', 'V', 'w', 'W', 'x', 'X', 'y', 'Y', 'z', 'Z', '+', '~', '*', '#', '/', '!', '"', '§', '$', '%', '&', '/', '(', ')', '=', '?', '²', '³', '{', '[', ']', '}', '\\', '\'', '´', '`', '-', '_', '.', ':', ',', ';', '<', '>', '|', '@', '^', '°']

    return (
        <TimerWrapper>
            <BsStopwatch className="stop-watch"/>
            <div className="d-flex flex-column">
                <input type="text" pattern="[0-9]*" onKeyDown={ (evt) => excludedSymbols.includes(evt.key)  && evt.preventDefault() } value={minutes} onChange={changeMinutes}/>
            </div>
            {" "}
            <div className="d-flex flex-column">
                <input type="text" pattern="[0-9]*" onKeyDown={ (evt) => excludedSymbols.includes(evt.key)  && evt.preventDefault() } value={seconds} onChange={changeSeconds}/>
            </div>
            {" "}
            <div className="d-flex flex-column">
                <input value={milliSeconds} readOnly={true}/>
            </div>
        </TimerWrapper>
    )
}

export default Timer;