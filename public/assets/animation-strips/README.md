# Animation strips

Frames side by side, left to right; the file name gives the frame size and count (`pig-walk-32x32-4f` = four 32×32 frames). Feed them to the game's `Sprite` component (`frames`, `w`, `h`, `fps`): walks look right at 6 fps (3.5 fps for a weak animal, as the game does), the coin spin at 8 fps, the farmer idle at 2 fps, the plane at 10 fps. Walk cycles: frames 1 and 3 lift one pair of legs and bob the body by 1px.
