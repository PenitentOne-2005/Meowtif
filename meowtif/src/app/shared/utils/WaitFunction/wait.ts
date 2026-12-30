const ANIMATION_MS = 260;

const wait = () => {
  return new Promise((resolve) => setTimeout(resolve, ANIMATION_MS));
};

export default wait;
