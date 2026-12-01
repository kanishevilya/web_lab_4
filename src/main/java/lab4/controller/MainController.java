package lab4.controller;

import jakarta.servlet.http.HttpServletResponse;
import lab4.model.CheckResult;
import lab4.model.ParsedPoint;
import lab4.model.PointRequest;
import lab4.service.AreaCheckService;
import lab4.service.InvalidPointException;
import lab4.service.PointValidator;
import lab4.storage.ResultStorage;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.time.ZonedDateTime;

@Controller
@RequestMapping("/main")
public class MainController {
    private final ResultStorage storage;
    private final AreaCheckService areaCheckService;
    private final PointValidator validator;

    public MainController(ResultStorage storage, AreaCheckService areaCheckService, PointValidator validator) {
        this.storage = storage;
        this.areaCheckService = areaCheckService;
        this.validator = validator;
    }

    @GetMapping
    public String page(@ModelAttribute("point") PointRequest point, Model model) {
        model.addAttribute("results", storage.getAll());
        return "main";
    }

    @GetMapping("/check")
    public String check(@ModelAttribute("point") PointRequest point,
                        Model model,
                        RedirectAttributes redirectAttributes,
                        HttpServletResponse response) {
        long start = System.nanoTime();

        ParsedPoint p;
        try {
            p = validator.validate(point);
        } catch (InvalidPointException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            model.addAttribute("error", e.getMessage());
            model.addAttribute("results", storage.getAll());
            return "main";
        }

        boolean hit = areaCheckService.contains(p.x(), p.y(), p.r());
        CheckResult result = new CheckResult(
                p.x().toPlainString(), p.y().toPlainString(), p.r().toPlainString(),
                hit, ZonedDateTime.now(), System.nanoTime() - start);
        storage.add(result);

        redirectAttributes.addAttribute("x", point.getX());
        redirectAttributes.addAttribute("y", point.getY());
        redirectAttributes.addAttribute("r", point.getR());
        return "redirect:/main";
    }
}
