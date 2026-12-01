"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  combinedExperiences,
  credibilityOrganizations,
  eventPlanningPathway,
  inquiryContexts,
  signatureExperiences,
  type CombinedExperience,
  type CredibilityOrganization,
  type EventPlanningStep,
  type InquiryContext,
  type SignatureExperience,
} from "../signature-elements";
import { ResponsiveImage } from "./responsive-image";
import { QuoteModalTrigger } from "./quote-modal-trigger";
import { ProcessStartAction } from "./process-start-action";
import { ExperienceImageCarousel } from "./experience-image-carousel";
import cardStyles from "./experience-selector-cards.module.css";
import { experienceCardMedia } from "../experience-card-media";
import { ExperienceLineIcon } from "./experience-line-icon";

const experienceSelectorActions: Record<string, string> = {
  coffee: "Sip",
  dessert: "Indulge",
  seating: "Gather",
};

function SignatureSelectorVideo({
  video,
}: {
  video: NonNullable<SignatureExperience["video"]>;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    const element = videoRef.current;

    if (!element) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!hasLoadedRef.current) {
            element.load();
            hasLoadedRef.current = true;
          }

          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            void element.play().catch(() => undefined);
          }
        } else {
          element.pause();
          element.currentTime = 0;
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      aria-hidden="true"
      className="signature-selector-image"
      loop
      muted
      playsInline
      poster={video.poster}
      preload="none"
      style={{
        height: "100%",
        inset: 0,
        objectFit: "cover",
        position: "absolute",
        width: "100%",
      }}
    >
      <source src={video.webm} type="video/webm" />
      <source src={video.mp4} type="video/mp4" />
    </video>
  );
}

export function ExperienceSelector({
  cardAlignment,
  experiences = signatureExperiences,
  footer,
  heading = "Choose where the experience begins.",
  headingClassName,
  description = "Each experience has its own atmosphere and purpose. Together, they create one cohesive event language.",
  id,
  showDescription = true,
  showItemLabels = true,
  useItemHeadings = false,
  variant = "default",
}: {
  cardAlignment?: "start" | "start-mobile";
  experiences?: readonly SignatureExperience[];
  footer?: ReactNode;
  heading?: ReactNode;
  headingClassName?: string;
  description?: string;
  id?: string;
  showDescription?: boolean;
  showItemLabels?: boolean;
  useItemHeadings?: boolean;
  variant?: "default" | "dark" | "taupe" | "bridal" | "birthday";
} = {}) {
  return (
    <section
      className={[
        "signature-selector",
        variant === "dark" ? "signature-selector-dark" : "",
        variant === "taupe" ? "signature-selector-taupe" : "",
        variant === "bridal" ? "signature-selector-bridal" : "",
        variant === "birthday" ? "signature-selector-birthday" : "",
      ].filter(Boolean).join(" ")}
      id={id}
      aria-labelledby="signature-selector-title"
    >
      <header
        className={[
          "signature-section-heading",
          showDescription ? "" : "signature-section-heading-standalone",
        ].filter(Boolean).join(" ")}
      >
        <h2 className={headingClassName} id="signature-selector-title">{heading}</h2>
        {showDescription ? (
          <p>{description}</p>
        ) : null}
      </header>
      <div className={cardStyles.grid} data-service-card-grid>
        {experiences.map((configuredExperience) => {
          const experience: SignatureExperience = {
            ...configuredExperience,
            ...experienceCardMedia[configuredExperience.id],
          };
          const heading = experience.headingLead && experience.headingDetail ? (
            <>
              <span className="signature-selector-heading-lead">
                {experience.headingLead}
              </span>{" "}
              <span className="signature-selector-heading-detail">
                {experience.carouselImages && experience.headingDetail.endsWith("Matcha Service") ? <>{experience.headingDetail.slice(0, -14)}<span className="signature-selector-keep-together">Matcha Service</span></> : experience.headingDetail}
              </span>
            </>
          ) : experience.name;

          const copy = (
            <div className={cardStyles.copy} data-service-copy data-alignment={cardAlignment}>
              {showItemLabels ? <span className={cardStyles.label}>{experience.label}</span> : null}
              {useItemHeadings ? (
                <h3 className={cardStyles.heading}>{heading}</h3>
              ) : (
                <strong className={cardStyles.heading}>{heading}</strong>
              )}
              {experience.tagline ? (
                <em className={cardStyles.tagline}>{experience.tagline}</em>
              ) : null}
              <span className={cardStyles.description} data-service-description>{experience.description}</span>
              {experience.supportingNote ? <small className={cardStyles.note}>{experience.supportingNote}</small> : null}
              <b className={cardStyles.action} aria-hidden="true">
                {experienceSelectorActions[experience.id] ?? "Explore"}
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
                  <path d="M2 14 14 2M8 2h6v6" />
                </svg>
              </b>
            </div>
          );
          if (experience.carouselImages && !experience.hideMedia) {
            return (
              <div className={cardStyles.card} data-service-card id={`experience-selector-${experience.id}`} key={experience.id}>
                <ExperienceImageCarousel className={cardStyles.media} images={experience.carouselImages} href={experience.href} />
                <Link href={experience.href} className={cardStyles.copyLink}>{copy}</Link>
              </div>
            );
          }
          return (
            <Link
              className={cardStyles.card}
              data-service-card
              data-without-media={experience.hideMedia || undefined}
              href={experience.href}
              id={`experience-selector-${experience.id}`}
              key={experience.id}
            >
              {!experience.hideMedia ? <span className={cardStyles.media} data-service-media>
                {experience.video ? (
                  <SignatureSelectorVideo video={experience.video} />
                ) : (
                  <ResponsiveImage
                    asset={experience.image}
                    className="signature-selector-image"
                    fill
                  />
                )}
              </span> : null}
              {copy}
            </Link>
          );
        })}
      </div>
      {footer ? <div className="signature-selector-footer">{footer}</div> : null}
    </section>
  );
}

export function EventPlanningPathway({
  id,
  steps = eventPlanningPathway,
  heading = "How the planning journey takes shape",
  description = "This sequence explains the planning path. The operational inquiry remains a separate, focused handoff.",
  showDescription = true,
  actionLabel,
}: {
  id?: string;
  steps?: readonly EventPlanningStep[];
  actionLabel?: string;
  heading?: string;
  description?: string;
  showDescription?: boolean;
} = {}) {
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const stepNodes = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              Math.abs(first.boundingClientRect.top - window.innerHeight * 0.44) -
              Math.abs(second.boundingClientRect.top - window.innerHeight * 0.44),
          )[0];

        if (visibleEntry) {
          setActiveStep(Number((visibleEntry.target as HTMLElement).dataset.stepIndex));
        }
      },
      {
        rootMargin: "-36% 0px -44% 0px",
        threshold: 0,
      },
    );

    stepNodes.current.forEach((node) => {
      if (node) {
        observer.observe(node);
      }
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section id={id} className="signature-pathway" aria-labelledby="signature-pathway-title">
      <header className="signature-section-heading signature-section-heading-compact">
        <h2 id="signature-pathway-title">{heading}</h2>
        {showDescription ? (
          <p>{description}</p>
        ) : null}
      </header>
      <ol className="signature-pathway-list">
        {steps.map((step, index) => (
          <li
            className={activeStep === index ? "is-scroll-active" : undefined}
            data-step-index={index}
            key={step.number}
            ref={(node) => {
              stepNodes.current[index] = node;
            }}
          >
            <div className="signature-pathway-step">
              <span>{step.number}</span>
              <strong>{step.title}</strong>
              <p>{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
      <ProcessStartAction label={actionLabel} />
    </section>
  );
}

export function CombinedExperienceFeature({
  id,
  combinations = combinedExperiences,
  heading = "Popular Combinations",
  description = "The right combination of coffee bar service, live dessert, and event rentals is shaped around your occasion, setting, and guest experience.",
  cardTitlesAsHeadings = true,
  footer,
  showGridSurface = false,
  useLineIcons = true,
  variant = "popular",
}: {
  id?: string;
  combinations?: readonly CombinedExperience[];
  heading?: string;
  description?: string;
  cardTitlesAsHeadings?: boolean;
  footer?: ReactNode;
  showGridSurface?: boolean;
  useLineIcons?: boolean;
  variant?: "popular" | "original";
} = {}) {
  return (
    <section
      id={id}
      className={`signature-combinations${variant === "popular" ? " popular-combinations" : ""}${showGridSurface ? " luxe-grid-section" : ""}${useLineIcons ? " signature-combinations-line-icons" : ""}`}
      aria-labelledby="signature-combinations-title"
    >
      {showGridSurface ? <span className="luxe-section-grid" aria-hidden="true" /> : null}
      <div className="signature-combinations-intro">
        <h2 id="signature-combinations-title">{heading}</h2>
        <p>{description}</p>
      </div>
      <div className="signature-combinations-list">
        {combinations.map((combination) => (
          <QuoteModalTrigger key={combination.id}>
            <div className="signature-combination-main">
              <small>{combination.occasion}</small>
              {cardTitlesAsHeadings ? (
                <h3>
                  <strong>{combination.title}</strong>
                </h3>
              ) : (
                <strong>{combination.title}</strong>
              )}
              <span>{combination.description}</span>
            </div>
            <span className={useLineIcons ? "signature-combination-icons" : "signature-combination-orbit"} aria-hidden="true">
              {combination.experienceIds.map((experienceId) => (
                useLineIcons ? <ExperienceLineIcon type={experienceId} key={experienceId} /> : <i className={`signature-node-${experienceId}`} key={experienceId} />
              ))}
            </span>
          </QuoteModalTrigger>
        ))}
      </div>
      {footer ? <div className="signature-combinations-footer">{footer}</div> : null}
    </section>
  );
}

// Keep the supplied symbol and wordmark; enlarge and strengthen only the descriptor.
function DupontOrganizationLogo() {
  const id = useId().replaceAll(":", "");
  return (
    <svg viewBox="0 0 1412 592" className="dupont-organization-artwork" aria-hidden="true" focusable="false">
      <defs>
        <filter id={`${id}-transparent`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          {/* Turn the white canvas into alpha while retaining the strip's black artwork. */}
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -0.2126 -0.7152 -0.0722 0 1" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <clipPath id={`${id}-descriptor`}>
          <rect x="550" y="438" width="862" height="75" />
        </clipPath>
        <mask id={`${id}-wordmark`} maskUnits="userSpaceOnUse" x="0" y="0" width="1412" height="592">
          <rect width="1412" height="592" fill="white" />
          <rect x="550" y="438" width="862" height="75" fill="black" />
        </mask>
        <filter id={`${id}-weight`} colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="table" tableValues="1 0" />
            <feFuncG type="table" tableValues="1 0" />
            <feFuncB type="table" tableValues="1 0" />
          </feComponentTransfer>
          <feMorphology operator="dilate" radius="1.4" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="1 0" />
            <feFuncG type="table" tableValues="1 0" />
            <feFuncB type="table" tableValues="1 0" />
          </feComponentTransfer>
        </filter>
      </defs>
      <g filter={`url(#${id}-transparent)`}>
        <image href="/images/logo-dupont-contracting.png" width="1412" height="592" mask={`url(#${id}-wordmark)`} />
        <g transform="translate(-29.25 -76) scale(1.03 1.16)">
          <g clipPath={`url(#${id}-descriptor)`}>
            <image href="/images/logo-dupont-contracting.png" width="1412" height="592" filter={`url(#${id}-weight)`} />
          </g>
        </g>
      </g>
    </svg>
  );
}

export function CredibilityStrip({
  organizations = credibilityOrganizations,
  variant = "default",
  label,
  showLabel = true,
}: {
  organizations?: readonly CredibilityOrganization[];
  variant?: "default" | "hero";
  label?: string;
  showLabel?: boolean;
}) {
  const approvedOrganizations = organizations.filter(
    (organization) => organization.permission === "approved",
  );
  const resolvedLabel =
    label ??
    (variant === "hero"
      ? "Trusted by"
      : "Selected organizations Luxe has served");

  if (approvedOrganizations.length === 0) {
    return null;
  }

  return (
    <section
      className={`signature-credibility signature-credibility-${variant}`}
      aria-label={showLabel ? undefined : resolvedLabel}
      aria-labelledby={showLabel ? `signature-credibility-title-${variant}` : undefined}
      data-evidence-status="approved-organization-names"
      data-evidence-boundary="no-testimonial-endorsement-or-case-study-inference"
    >
      {showLabel ? (
        <p id={`signature-credibility-title-${variant}`}>{resolvedLabel}</p>
      ) : null}
      <ul>
        {approvedOrganizations.map((organization) => (
          <li
            className={`signature-organization-${organization.name
              .toLowerCase()
              .replaceAll(/[^a-z0-9]+/g, "-")
              .replaceAll(/(^-|-$)/g, "")}`}
            key={organization.name}
          >
            {variant === "hero" ? (
              <>
                <span className="signature-organization-logo" aria-hidden="true">
                  {organization.logo ? (
                    organization.logo.id === "organization-logo-dupont-contracting" ? (
                      <DupontOrganizationLogo />
                    ) : (
                      <ResponsiveImage asset={organization.logo} />
                    )
                  ) : null}
                </span>
                <span className="signature-organization-name">{organization.name}</span>
              </>
            ) : (
              organization.name
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ContextualInquiryPanel({
  id,
  context,
  contextKey = "default",
  showEyebrow = true,
}: {
  id?: string;
  context?: InquiryContext;
  contextKey?: string;
  showEyebrow?: boolean;
}) {
  const resolvedContext =
    context ?? inquiryContexts[contextKey] ?? inquiryContexts.default;

  return (
    <section id={id} className="signature-inquiry" aria-labelledby={`signature-inquiry-${contextKey}`}>
      <div className="signature-inquiry-mark" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="signature-inquiry-copy">
        {showEyebrow ? (
          <p className="foundation-label">{resolvedContext.eyebrow}</p>
        ) : null}
        <h2 id={`signature-inquiry-${contextKey}`}>{resolvedContext.heading}</h2>
        <p>{resolvedContext.description}</p>
      </div>
      <QuoteModalTrigger>
        {resolvedContext.cta}
      </QuoteModalTrigger>
    </section>
  );
}
