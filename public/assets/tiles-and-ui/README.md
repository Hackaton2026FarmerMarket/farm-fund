# Tiles and UI

`grass-tile` and `dirt-tile` (16×16) repeat seamlessly as `background-image` (`background-size: 32px` for ×2). The `-9slice` frames are 24×24 with 8px corners, made for CSS `border-image`; slice by a third so it works whatever the file's display size: `border-image: url(fence-9slice.svg) 33.334% fill / 16px round` (fence) or `… 33.334% fill / 16px stretch` (panel, button, button-green, tab). 16px borders keep the pixels square at ×2.
