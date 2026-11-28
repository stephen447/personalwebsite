import { fireEvent, render, screen, within } from '@testing-library/react';
import Project from './Project';

const project = {
  title: 'Example project',
  year: '2026',
  description: 'A useful application',
  technologyStack: ['React', 'CSS'],
};

describe('Project', () => {
  test('renders a linked project with its content and a safe external destination', () => {
    render(<Project {...project} url="https://example.com/project" />);
    const link = screen.getByRole('link', { name: /Example project/ });
    expect(link).toHaveAttribute('href', 'https://example.com/project');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(
      screen.getByRole('heading', { name: project.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(project.description)).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('CSS')).toBeInTheDocument();
    expect(within(link).queryByRole('button')).not.toBeInTheDocument();
  });

  test('renders projects without a URL as content rather than a broken link', () => {
    render(<Project {...project} />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: project.title }),
    ).toBeInTheDocument();
    expect(screen.getByText(project.year)).toBeInTheDocument();
  });

  test('supports a project without technology metadata', () => {
    render(<Project title="Minimal project" />);
    expect(
      screen.getByRole('heading', { name: 'Minimal project' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('React')).not.toBeInTheDocument();
  });
  test('toggles descriptions and categorized technologies independently', () => {
    render(
      <Project
        {...project}
        description={[
          project.description,
          'Supporting details',
          'Final paragraph',
        ]}
        technologyCategories={[
          {
            name: 'Frontend',
            technologies: ['JavaScript', 'HTML', 'CSS', 'React', 'Vue'],
          },
          { name: 'Backend', technologies: ['Python', 'SQL'] },
          { name: 'Empty', technologies: [] },
        ]}
      />,
    );
    const descriptionToggle = screen.getByRole('button', { name: 'Read more' });
    expect(descriptionToggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText(project.description)).toBeVisible();
    expect(screen.queryByText('Supporting details')).not.toBeInTheDocument();
    fireEvent.click(descriptionToggle);
    expect(descriptionToggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Supporting details')).toBeVisible();
    expect(screen.getByText('Final paragraph')).toBeVisible();
    const technologiesToggle = screen.getByRole('button', {
      name: 'Show all 7 technologies',
    });
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    expect(screen.getByText('JavaScript')).toBeVisible();
    expect(screen.queryByText('SQL')).not.toBeInTheDocument();
    fireEvent.click(technologiesToggle);
    expect(technologiesToggle).toHaveAttribute('aria-expanded', 'true');
    expect(technologiesToggle).toHaveAttribute('aria-controls');
    expect(screen.getByRole('heading', { name: 'Frontend' })).toBeVisible();
    expect(screen.getByText('Python')).toBeVisible();
    expect(screen.queryByText('Empty')).not.toBeInTheDocument();
    expect(screen.getByText('SQL')).toBeVisible();
    fireEvent.click(descriptionToggle);
    expect(descriptionToggle).toHaveTextContent('Read more');
    expect(screen.queryByText('Supporting details')).not.toBeInTheDocument();
    expect(screen.queryByText('Final paragraph')).not.toBeInTheDocument();
    expect(screen.getByText('Python')).toBeVisible();
    fireEvent.click(technologiesToggle);
    expect(technologiesToggle).toHaveTextContent('Show all 7 technologies');
    expect(screen.getByText('Python')).toBeVisible();
    expect(screen.queryByText('SQL')).not.toBeInTheDocument();
  });

  test('supports legacy technologies and empty technology lists', () => {
    const { rerender } = render(
      <Project title="Legacy" technologyStackContent="Legacy technology" />,
    );
    expect(screen.getByText('Legacy technology')).toBeVisible();
    rerender(<Project title="Empty" technologyStack={[]} />);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
  test('shows exactly six technologies without a toggle and hides later categories until expanded', () => {
    const technologies = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'];
    const { rerender } = render(
      <Project title="Six" technologyStack={new Set(technologies)} />,
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    rerender(
      <Project
        title="Seven"
        technologyCategories={[
          { name: 'First', technologies },
          { name: 'Later', technologies: ['Seven'] },
        ]}
      />,
    );
    expect(
      screen.queryByRole('heading', { name: 'Later' }),
    ).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'Show all 7 technologies' }),
    );
    expect(screen.getByRole('heading', { name: 'Later' })).toBeVisible();
    expect(screen.getAllByRole('listitem')).toHaveLength(7);
  });
});
