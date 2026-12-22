type ProjectShelfProps = {
  levels?: number;
};

export function ProjectShelf({ levels = 3 }: ProjectShelfProps) {
  return (
    <div className="project-shelf">
      <img src="/assets/sprites/shelf-top.png" alt="" />

      {Array.from({ length: levels }, (_, index) => (
        <div className="project-shelf__level" key={index}>
          <div className="project-shelf__items">
            {/* アイテムを配置する場所 */}
          </div>

          <img src="/assets/sprites/shelf.png" alt="" />
        </div>
      ))}

      <img src="/assets/sprites/shelf-bottom.png" alt="" />
    </div>
  );
}