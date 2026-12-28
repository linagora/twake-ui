// Automatically created, please run `scripts/generate-svgr.sh ` to regenerate;
import * as React from "react";
import type { SVGProps } from "react";
function SvgResizeCorner({
  iconRef,
  ...props
}: SVGProps<SVGSVGElement> & {
  iconRef?: React.Ref<SVGSVGElement>,
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      ref={iconRef}
      {...props}
    >
      <path d="M15.884 4.312A16.36 16.36 0 0 1 4.312 15.884a3.425 3.425 0 0 1-1.773-6.617 9.51 9.51 0 0 0 6.728-6.728 3.425 3.425 0 0 1 6.617 1.773" />
    </svg>
  );
}
export default SvgResizeCorner;

