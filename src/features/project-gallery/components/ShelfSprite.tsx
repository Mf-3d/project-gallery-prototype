type ShelfSpriteProps = {
  width?: number;
};

export function ShelfSprite({ width = 640 }: ShelfSpriteProps) {
  return (
    <div className="shelf-sprite" style={{ width }}>
      <div className="shelf-support shelf-support--left" />
      <div className="shelf-support shelf-support--right" />
      <div className="shelf-board" />
    </div>
  );
}