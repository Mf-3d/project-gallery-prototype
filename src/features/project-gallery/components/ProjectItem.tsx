type ProjectItemProps = {
  title: string;
  thumbnail?: string;
};

export function ProjectItem({
  title,
  thumbnail,
}: ProjectItemProps) {
  return (
    <div className="project-item">
      <div className="project-item__case">
        <div className="project-item__thumbnail">
          {thumbnail ? (
            <img src={thumbnail} alt="" />
          ) : (
            <div className="project-item__placeholder" />
          )}
        </div>
      </div>

      <span>{title}</span>
    </div>
  );
}