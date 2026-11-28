import { useId, useState } from 'react';
import './Project.css';
import linkIcon from '../../media/linkIcon.png';

const VISIBLE_TECHNOLOGY_COUNT = 6;

/** Render independently expandable project details and optional technology categories. */
export default function Project(props) {
  const {
    title,
    year,
    description = [],
    technologyStackContent,
    technologyStack,
    technologyCategories = [],
    url,
  } = props;
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  const [technologiesExpanded, setTechnologiesExpanded] = useState(false);
  const paragraphs = Array.isArray(description) ? description : [description];
  const descriptionId = useId();
  const technologyStackId = useId();
  const categories = technologyCategories.length
    ? technologyCategories
    : [{ name: '', technologies: Array.from(technologyStack || []) }];
  const totalTechnologies = categories.reduce(
    /** Count technologies across all categories. */
    (total, category) => total + category.technologies.length,
    0,
  );
  const visibleCategories = categories.reduce(
    /** Apply one preview limit across categories while preserving their order. */
    (visible, category) => {
      const remainingCount = technologiesExpanded
        ? category.technologies.length
        : Math.max(0, VISIBLE_TECHNOLOGY_COUNT - visible.technologyCount);
      const technologies = category.technologies.slice(0, remainingCount);
      if (technologies.length > 0) {
        visible.categories.push({ ...category, technologies });
        visible.technologyCount += technologies.length;
      }
      return visible;
    },
    { categories: [], technologyCount: 0 },
  ).categories;

  /** Toggle the description without activating the project link. */
  function handleDescriptionToggle() {
    setDescriptionExpanded(!descriptionExpanded);
  }

  /** Toggle additional technologies independently of the description. */
  function handleTechnologiesToggle() {
    setTechnologiesExpanded(!technologiesExpanded);
  }

  return (
    <div className="project__container">
      <div className="project__header">
        <h2 className="project__title">
          {url ? (
            <a
              className="project__title-link"
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {title}
              <img alt="" className="project__image--link" src={linkIcon} />
            </a>
          ) : (
            title
          )}
        </h2>
      </div>
      <p className="project__year">{year}</p>
      {paragraphs.length > 0 && (
        <>
          <div className="project__description" id={descriptionId}>
            {(descriptionExpanded ? paragraphs : paragraphs.slice(0, 1)).map(
              /** Keep each paragraph separate and preserve its original order. */
              (paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ),
            )}
          </div>
          <button
            className="project__toggle project__description-toggle"
            type="button"
            aria-expanded={descriptionExpanded}
            aria-controls={descriptionId}
            onClick={handleDescriptionToggle}
          >
            {descriptionExpanded ? 'Show less' : 'Read more'}
          </button>
        </>
      )}
      <div className="project__technology-stack-content">
        {technologyStackContent}
      </div>
      {totalTechnologies > 0 && (
        <div className="project__technology-stack">
          <div
            className="project__technology-categories"
            id={technologyStackId}
          >
            {visibleCategories.map(
              /** Render only categories containing visible technologies. */
              (category) => (
                <section
                  className="project__technology-category"
                  key={category.name}
                  aria-label={category.name || undefined}
                >
                  {category.name && (
                    <h3 className="project__technology-category-title">
                      {category.name}
                    </h3>
                  )}
                  <ul className="project__technology-list">
                    {category.technologies.map(
                      /** Render each technology within its category. */
                      (technology) => (
                        <li className="project__technology" key={technology}>
                          {technology}
                        </li>
                      ),
                    )}
                  </ul>
                </section>
              ),
            )}
          </div>
          {totalTechnologies > VISIBLE_TECHNOLOGY_COUNT && (
            <button
              className="project__toggle"
              type="button"
              aria-expanded={technologiesExpanded}
              aria-controls={technologyStackId}
              onClick={handleTechnologiesToggle}
            >
              {technologiesExpanded
                ? 'Show less'
                : `Show all ${totalTechnologies} technologies`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
