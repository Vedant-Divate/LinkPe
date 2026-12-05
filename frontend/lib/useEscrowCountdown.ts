import { useEffect, useState } from "react";

const TIME_LOCK_SECONDS = 60;

export function useEscrowCountdown(
  state: number,
  submissionTimestamp: number,
  blockTimestamp?: bigint,
) {
  const [remainingTime, setRemainingTime] = useState(0);

  useEffect(() => {
    if (state !== 2 || submissionTimestamp <= 0 || blockTimestamp === undefined) {
      setRemainingTime(0);
      return;
    }

    const expiresAt = BigInt(submissionTimestamp) + BigInt(TIME_LOCK_SECONDS);
    const blockObservedAt = performance.now();
    const updateRemainingTime = () => {
      const elapsed = BigInt(Math.floor((performance.now() - blockObservedAt) / 1000));
      const difference = expiresAt - (blockTimestamp + elapsed);
      setRemainingTime(difference > 0n ? Number(difference) : 0);
    };

    updateRemainingTime();
    const intervalId = window.setInterval(updateRemainingTime, 1000);
    return () => window.clearInterval(intervalId);
  }, [state, submissionTimestamp, blockTimestamp]);

  const isExpiredOnChain =
    state === 2 &&
    submissionTimestamp > 0 &&
    blockTimestamp !== undefined &&
    blockTimestamp >= BigInt(submissionTimestamp) + BigInt(TIME_LOCK_SECONDS);

  return { remainingTime, isExpiredOnChain };
}
