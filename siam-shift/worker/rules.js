// Job order follows the quest list. The client previews these terms and the
// server computes and freezes them independently when a round starts.
const rewards = [40,65,50,45,70,40,55,60,45,50,65,50,35,55,60,70,60,45,65,50];
const durations = [12,23,15,17,26,14,20,19,16,18,22,17,13,21,20,24,21,15,25,18];

function jobTerms(id, mode = 0) {
  return {
    seconds: mode === 1 ? Math.ceil(durations[id] * 65 / 100) : durations[id],
    amount: mode === 2 ? Math.round(rewards[id] * 140 / 100) : rewards[id],
    energy: mode
  };
}
